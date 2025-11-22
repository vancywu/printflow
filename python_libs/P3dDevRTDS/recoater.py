from .PrinterAxis import PrinterAxis

class recoater:
    """
    铺粉车类

    Attributes:
        m_travel (float): 总行程
        m_travel1 (float): 行程1
        m_speed1 (float): 铺粉1速度
        m_speed2 (float): 铺粉2速度
    """

     # 静态属性，存储单例实例
    _instance = None
    _initialized = False

    def __new__(cls):
        """重写 __new__ 方法实现单例模式"""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self, travel: float = 0.0, travel1: float = 0.0, speed1: float = 0.0, speed2: float = 0.0):
        """
        初始化铺粉车

        Args:
            travel: 总行程
            travel1: 行程1
            speed1: 铺粉1速度
            speed2: 铺粉2速度
        """
        self.m_travel = travel
        self.m_travel1 = travel1
        self.m_speed1 = speed1
        self.m_speed2 = speed2
        self.m_axis = PrinterAxis()

    @classmethod
    def get_instance(cls):
        """获取 buildPlat 单例实例"""
        return cls()

    def isOrigin(self) -> bool:
        """检查是否在原点位置"""
        return PrinterAxis.get_instance().isOrigin("recoater")

    def isFar(self) -> bool:
        """检查是否在远端位置"""
        return PrinterAxis.get_instance().isFar("recoater")

    def isIdle(self) -> bool:
        """检查是否处于空闲状态"""
        return PrinterAxis.get_instance().isIdle("recoater")

    def getPosition(self) -> float:
        """获取当前位置"""
        return PrinterAxis.get_instance().getPosition("recoater")

    def moveFar(self, speed: float) -> None:
        """向远端运动（指定速度）"""
        PrinterAxis.get_instance().moveFar("recoater", speed)

    def moveFar(self, speed: float, distance: float) -> None:
        """向远端运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveFar("recoater", speed, distance)

    def moveOrigin(self, speed: float) -> None:
        """向原点运动（指定速度）"""
        PrinterAxis.get_instance().moveOrigin("recoater", speed)

    def moveOrigin(self, speed: float, distance: float) -> None:
        """向原点运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveOrigin("recoater", speed, distance)

    def moveUp(self, speed: float) -> None:
        """向上运动（指定速度）"""
        PrinterAxis.get_instance().moveUp("recoater", speed)

    def moveUp(self, speed: float, distance: float) -> None:
        """向上运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveUp("recoater", speed, distance)

    def moveDown(self, speed: float) -> None:
        """向下运动（指定速度）"""
        PrinterAxis.get_instance().moveDown("recoater", speed)

    def moveDown(self, speed: float, distance: float) -> None:
        """向下运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveDown("recoater", speed, distance)

    def stop(self) -> None:
        """停止运动"""
        PrinterAxis.get_instance().stop("recoater")
