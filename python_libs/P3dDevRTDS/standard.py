"""
# 3D打印流程控制代码
# 生成时间: 2025-11-17 04:40:48
# 生成器版本: 1.0.0
# API版本: 1.0.0
# 一致性标定状态: 已标定

注意：
- 此代码由Blockly可视化编程工具自动生成
- 请确保运行环境中的3D打印运动控制库API版本与上述版本兼容
- 如需修改，请在Blockly编辑器中进行，直接修改此文件可能导致版本不匹配问题
"""

import math
import time
import random
import datetime
import threading

printFlow = None

class PrintFlow:
    def __init__(self):
        # 定义实例变量
        self.first_layer= True   #首层标志
        self.scanning_t = None   #扫描线程

    def onMarkStart(self):
        #打印启动
        log.info("onMarkStart enter------------")

        self.first_layer= True
        self.scanning_t = None
        log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))

        #1)铺粉车回到原点
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveOrigin(recoater.m_speed1)
        log.info("[1] recoater moving enter: start=%f, final=Origin, speed1=%f" % (oldPos, recoater.m_speed1))
        while True:
            if recoater.m_axis.isIdle() :
                if recoater.m_axis.isOrigin() :
                    # recoater.setZeroPostion() #强制回零
                    log.info("[1] recoater reached origin")
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[1] recoater moving leave")
        log.info("-"*40)

        #2)粉料缸上粉,按上粉距离向上运动
        oldPos = powderBed.m_axis.getPosition() #起始位置
        powderBed.m_axis.moveUp(powderBed.m_speed, powderBed.m_powderDistance)
        log.info("[2] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + powderBed.m_powderDistance, powderBed.m_powderDistance))
        while True:
            #异常:粉料缸到达远限位
            if powderBed.m_axis.isFar() :
                log.info("[2] powderbed reached [far limit]")
                return False

            newPos = powderBed.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if powderBed.m_axis.isIdle() :
                #轴动上粉距离,已到位
                if self.isReachedPosition(distance, powderBed.m_powderDistance) :
                    log.info("[2] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[2] powderbed moving leave")
        log.info("-"*40)

        #3)铺粉车铺粉1:从原点向远端运动,根据行程1移动到指定位置,即中间位置。
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveFar(recoater.m_speed1, recoater.m_travel1)
        log.info("[3] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + recoater.m_travel1, recoater.m_travel1))
        while True:
            #异常:铺粉车到达远限位
            if recoater.m_axis.isFar() :
                log.info("[3] recoater reached [far limit]")
                return False

            newPos = recoater.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if recoater.m_axis.isIdle() :
                #轴动行程1距离,已到位
                if self.isReachedPosition(distance, recoater.m_travel1) :
                    log.info("[3] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[3] recoater moving leave")

        log.info("onMarkStart leave------------")
        return True

    def onMarkStop(self):
        #打印停止
        log.info("onMarkStop enter------------")

        log.info("onMarkStop leave------------")
        return True

    def onLayerStart(self):
        #层扫描开始
        log.info("onLayerStart enter------------")

        log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))

        #1)成型缸下降,向下移动指定[层厚距离],首次不下降。
        if not self.first_layer :
            self.first_layer = False    #是否首次
            log.info("[1] self.first_layer: %s" % (self.first_layer))

            oldPos = buildPlat.m_axis.getPosition() #起始位置
            buildPlat.m_axis.moveDown(buildPlat.m_speed, buildPlat.m_layerMoveDistance)
            log.info("[1] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + buildPlat.m_layerMoveDistance, buildPlat.m_layerMoveDistance))
            while True:
                #异常:成型缸到达远限位
                if buildPlat.m_axis.isFar() :
                    log.info("[1] buildPlat reached [far limit]")
                    return False

                newPos = buildPlat.m_axis.getPosition() #当前位置
                distance = math.fabs(newPos - oldPos)
                if buildPlat.m_axis.isIdle() :
                    #轴动下移距离,已到位
                    if self.isReachedPosition(distance, buildPlat.m_layerMoveDistance) :
                        log.info("[1] buildPlat reached target position=%f, distance=%f (mm)" % (newPos, distance))
                        break
                    else:
                        return False

                time.sleep(0.1)

            log.info("[1] buildPlat moving leave")

        log.info("-" * 40)

        #2)铺粉车铺粉2,从中间位置移动到远端。
        travel2 = recoater.m_travel - recoater.m_travel1 #[总行程 - 前半程]
        if travel2 > 0 :
            oldPos = recoater.m_axis.getPosition() #起始位置
            recoater.m_axis.moveFar(recoater.m_speed2, travel2)
            log.info("[2] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + travel2, travel2))
            while True:
                #异常:铺粉车到达远限位
                if recoater.m_axis.isFar() :
                    log.info("[2] recoater reached [far limit]")
                    break

                newPos = recoater.m_axis.getPosition() #当前位置
                distance = math.fabs(newPos - oldPos)
                if recoater.m_axis.isIdle() :
                    #轴动行程2距离,已到位
                    if self.isReachedPosition(distance, travel2) :
                        log.info("[2] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                        break
                    else:
                        return False

                time.sleep(0.1)

        log.info("[2] recoater moving leave")
        log.info("-" * 40)

        #3)成型缸下降避让铺粉车,下降一个固定距离,设为10mm
        #是否避让可配置,如果不避让则不下降。
        avoidance = 10 #成型缸避让距离
        oldPos = buildPlat.m_axis.getPosition() #起始位置
        buildPlat.m_axis.moveDown(buildPlat.m_speed, avoidance)
        log.info("[3] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos - avoidance, avoidance))
        while True:
            #异常:成型缸到达0限位
            if buildPlat.m_axis.isFar() :
                log.info("[3] buildPlat reached [far limit]")
                return False

            newPos = buildPlat.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if buildPlat.m_axis.isIdle() :
                #轴动避让距离,已到位
                if self.isReachedPosition(distance, avoidance) :
                    log.info("[3] buildPlat reached target position=%f, distance: %f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[3] buildPlat moving leave")
        log.info("-" * 40)

        #4)铺粉车回程2,从远端移动到中间
        if travel2 > 0 :
            oldPos = recoater.m_axis.getPosition() #起始位置
            recoater.m_axis.moveOrigin(recoater.m_speed2, travel2)
            log.info("[4] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos - travel2, travel2))
            while True:
                #异常:铺粉车到达0限位
                if recoater.m_axis.isOrigin() :
                    log.info("[4] recoater reached [origin limit]")
                    break

                newPos = recoater.m_axis.getPosition() #当前位置
                distance = math.fabs(newPos - oldPos)
                if recoater.m_axis.isIdle() :
                    #轴动行程2距离,已到位
                    if self.isReachedPosition(distance, travel2) :
                        log.info("[4] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                        break
                    else:
                        return False

                time.sleep(0.1)

            log.info("[4] recoater moving leave")

        log.info("-" * 40)

        #5)成型缸归位,上升到避让前位置
        oldPos = buildPlat.m_axis.getPosition() #起始位置
        buildPlat.m_axis.moveUp(buildPlat.m_speed, avoidance)
        log.info("[5] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + avoidance, avoidance))
        while True:
            #异常:成型缸到达远限位
            if buildPlat.m_axis.isOrigin() :
                log.info("[5] buildPlat reached [origin limit]")
                return False

            newPos = buildPlat.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if buildPlat.m_axis.isIdle() :
                #轴动避让距离,已到位
                if self.isReachedPosition(distance, avoidance) :
                    log.info("[5] buildPlat reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[5] buildPlat moving leave")
        log.info("-" * 40)

        #6)启动运行扫描期间的动作
        #并发调用,join到主线程
        log.info("[6] run scanning thread enter")

        self.scanning_t = threading.Thread(target=PrintFlow.onLayerScanning, args=(self,))
        self.scanning_t.start()

        log.info("[6] run scanning thread leave")

        log.info("onLayerStart leave------------")
        return True

    def onLayerScanning(self):
        #层扫描期动作
        log.info("onLayerScanning enter------------")

        #1)粉料缸下降避让铺粉车,粉料缸下降一个固定距离
        avoidance = 5 #粉料缸避让距离
        oldPos = powderBed.m_axis.getPosition() #起始位置
        powderBed.m_axis.moveDown(powderBed.m_speed, avoidance)
        log.info("[1] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + avoidance, avoidance))
        while True:
            #异常:粉料缸到达0限位
            if powderBed.m_axis.isOrigin() :
                log.info("[1] powderbed reached [origin limit]")
                return False

            newPos = powderBed.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if powderBed.m_axis.isIdle() :
                #轴动避让距离,已到位
                if self.isReachedPosition(distance, avoidance) :
                    log.info("[1] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[1] powderbed moving leave")

        log.info("-" * 40)

        #2)铺粉车回程1,从中间移动到原点
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveOrigin(recoater.m_speed1)
        log.info("[2] recoater moving enter: start=%f, final=Origin" % (oldPos))
        while True:
            newPos = recoater.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if recoater.m_axis.isIdle() :
                if recoater.m_axis.isOrigin() :
                    # recoater.setZeroPostion() #强制回零
                    log.info("[2] recoater reached origin=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[2] recoater moving leave")

        log.info("-" * 40)

        #3)粉料缸上粉,按上粉距离向上运动(前面多下降了避让距离,复进是否要加上?)
        restored = powderBed.m_powderDistance + avoidance; #复进距离要加上
        oldPos = powderBed.m_axis.getPosition() #起始位置
        powderBed.m_axis.moveUp(powderBed.m_speed, restored)
        log.info("[3] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + restored, restored))
        while True:
            #异常:粉料缸到达远限位
            if powderBed.m_axis.isFar() :
                log.info("[3] powderbed reached [far limit]")
                return False

            newPos = powderBed.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if powderBed.m_axis.isIdle() :
                #轴动上粉复进距离,已到位
                if self.isReachedPosition(distance, restored) :
                    log.info("[3] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)

        log.info("[3] powderbed moving leave")

        log.info("-" * 40)

        #4)铺粉车铺粉1,从原点向远端运动,根据行程1移动到指定位置,即中间位置。
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveFar(recoater.m_speed1, recoater.m_travel1)
        log.info("[4] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + recoater.m_travel1, recoater.m_travel1))
        while True:
            #异常:铺粉车到达远限位
            if recoater.m_axis.isFar() :
                log.info("[4] recoater reached [far limit]")
                return False

            newPos = recoater.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if recoater.m_axis.isIdle() :
                #铺粉1行程已到位
                if self.isReachedPosition(distance, recoater.m_travel1) :
                    log.info("[4] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)
        log.info("[4] recoater moving leave")

        log.info("onLayerScanning leave------------")
        return True

    def onLayerFinish(self):
        #层扫描结束
        log.info("onLayerFinish enter------------")

        log.info("[0] self.scanning_t: %s" % (self.scanning_t))

        #1)等待Layer Scanning线程完成
        if self.scanning_t :
            self.scanning_t.join(timeout = 15) # 设置15秒超时
            log.info("[1] scanning thread timeout.")

        log.info("onLayerFinish leave------------")
        return True

    def isReachedPosition(self, distance, travel):
        # 判断轴动计划和行程是否已到位
        # distance: 轴动距离
        # travel:   计划行程
        EPSILON = 5 #轴位置精度容差,单位(mm)
        #轴动距离-计划行程<=位置容差,已到位
        isReached = (math.fabs(distance - travel) <= EPSILON)
        log.info("    is reached position: %s = |%f - %f| <= %f" % (isReached, distance, travel, EPSILON))
        return isReached


