from .Log import Log

class PrinterAxis:
    """打印机运动轴类"""
    
    def __init__(self, axis_name: str = "unknown"):
        self.axis_name = axis_name
        self.log = Log("P3dDevRTDS", axis_name)

    def isOrigin(self) -> bool:
        """检查是否在原点位置"""
        self.log.info("isOrigin called")
        return True

    def isFar(self) -> bool:
        """检查是否在远端位置"""
        self.log.info("isFar called")
        return False

    def isIdle(self) -> bool:
        """检查是否处于空闲状态"""
        self.log.info("isIdle called")
        return True

    def getPosition(self) -> float:
        """获取当前位置"""
        self.log.info("getPosition called")
        return 0.0

    def moveFar(self, speed: float, distance: float = None) -> None:
        """向远端运动"""
        if distance:
            self.log.info(f"moveFar called: speed={speed}, distance={distance}")
        else:
            self.log.info(f"moveFar called: speed={speed}")

    def moveOrigin(self, speed: float, distance: float = None) -> None:
        """向原点运动"""
        if distance:
            self.log.info(f"moveOrigin called: speed={speed}, distance={distance}")
        else:
            self.log.info(f"moveOrigin called: speed={speed}")

    def moveUp(self, speed: float, distance: float = None) -> None:
        """向上运动"""
        if distance:
            self.log.info(f"moveUp called: speed={speed}, distance={distance}")
        else:
            self.log.info(f"moveUp called: speed={speed}")

    def moveDown(self, speed: float, distance: float = None) -> None:
        """向下运动"""
        if distance:
            self.log.info(f"moveDown called: speed={speed}, distance={distance}")
        else:
            self.log.info(f"moveDown called: speed={speed}")

    def stop(self) -> None:
        """停止运动"""
        self.log.info("stop called")
