from .PrinterAxis import PrinterAxis

class powderBed:
    """
    粉料缸类

    Attributes:
        m_travel (float): 行程
        m_speed (float): 速度
        m_powderDistance (float): 上粉距离
    """

    # 静态属性，存储单例实例

     # 静态属性，存储单例实例
    _instance = None
    _initialized = False

    def __new__(cls):
        """重写 __new__ 方法实现单例模式"""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self, travel: float = 0.0, speed: float = 0.0, powder_distance: float = 0.0):
        """
        初始化粉料缸

        Args:
            travel: 行程
            speed: 速度
            powder_distance: 上粉距离
        """
        self.m_travel = travel
        self.m_speed = speed
        self.m_powderDistance = powder_distance
        self.m_axis = PrinterAxis()

    @classmethod
    def get_instance(cls):
        """获取 powderBed 单例实例"""
        return cls()

    def isOrigin(self) -> bool:
        """检查是否在原点位置"""
        return PrinterAxis.get_instance().isOrigin("powderBed")

    def isFar(self) -> bool:
        """检查是否在远端位置"""
        return PrinterAxis.get_instance().isFar("powderBed")

    def isIdle(self) -> bool:
        """检查是否处于空闲状态"""
        return PrinterAxis.get_instance().isIdle("powderBed")

    def getPosition(self) -> float:
        """获取当前位置"""
        return PrinterAxis.get_instance().getPosition("powderBed")

    def moveFar(self, speed: float) -> None:
        """向远端运动（指定速度）"""
        PrinterAxis.get_instance().moveFar("powderBed", speed)

    def moveFar(self, speed: float, distance: float) -> None:
        """向远端运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveFar("powderBed", speed, distance)

    def moveOrigin(self, speed: float) -> None:
        """向原点运动（指定速度）"""
        PrinterAxis.get_instance().moveOrigin("powderBed", speed)

    def moveOrigin(self, speed: float, distance: float) -> None:
        """向原点运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveOrigin("powderBed", speed, distance)

    def moveUp(self, speed: float) -> None:
        """向上运动（指定速度）"""
        PrinterAxis.get_instance().moveUp("powderBed", speed)

    def moveUp(self, speed: float, distance: float) -> None:
        """向上运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveUp("powderBed", speed, distance)

    def moveDown(self, speed: float) -> None:
        """向下运动（指定速度）"""
        PrinterAxis.get_instance().moveDown("powderBed", speed)

    def moveDown(self, speed: float, distance: float) -> None:
        """向下运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveDown("powderBed", speed, distance)

    def stop(self) -> None:
        """停止运动"""
        PrinterAxis.get_instance().stop("powderBed")
