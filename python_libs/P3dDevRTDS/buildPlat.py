from .PrinterAxis import PrinterAxis

class buildPlat:

    # 静态属性，存储单例实例

     # 静态属性，存储单例实例
    _instance = None
    _initialized = False

    def __new__(cls):
        """重写 __new__ 方法实现单例模式"""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self, travel: float = 0.0, speed: float = 0.0, layer_move_distance: float = 0.0):
        """
        初始化成型缸

        Args:
            travel: 行程
            speed: 速度
            layer_move_distance: 层移距离
        """
        self.m_travel = travel
        self.m_speed = speed
        self.m_layerMoveDistance = layer_move_distance
        self.m_axis = PrinterAxis()

    @classmethod
    def get_instance(cls):
        """获取 buildPlat 单例实例"""
        return cls()

    def isOrigin(self) -> bool:
        """检查是否在原点位置"""
        return PrinterAxis.get_instance().isOrigin("buildPlat")

    def isFar(self) -> bool:
        """检查是否在远端位置"""
        return PrinterAxis.get_instance().isFar("buildPlat")

    def isIdle(self) -> bool:
        """检查是否处于空闲状态"""
        return PrinterAxis.get_instance().isIdle("buildPlat")

    def getPosition(self) -> float:
        """获取当前位置"""
        return PrinterAxis.get_instance().getPosition("buildPlat")

    def moveFar(self, speed: float) -> None:
        """向远端运动（指定速度）"""
        PrinterAxis.get_instance().moveFar("buildPlat", speed)

    def moveFar(self, speed: float, distance: float) -> None:
        """向远端运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveFar("buildPlat", speed, distance)

    def moveOrigin(self, speed: float) -> None:
        """向原点运动（指定速度）"""
        PrinterAxis.get_instance().moveOrigin("buildPlat", speed)

    def moveOrigin(self, speed: float, distance: float) -> None:
        """向原点运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveOrigin("buildPlat", speed, distance)

    def moveUp(self, speed: float) -> None:
        """向上运动（指定速度）"""
        PrinterAxis.get_instance().moveUp("buildPlat", speed)

    def moveUp(self, speed: float, distance: float) -> None:
        """向上运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveUp("buildPlat", speed, distance)

    def moveDown(self, speed: float) -> None:
        """向下运动（指定速度）"""
        PrinterAxis.get_instance().moveDown("buildPlat", speed)

    def moveDown(self, speed: float, distance: float) -> None:
        """向下运动（指定速度和距离）"""
        PrinterAxis.get_instance().moveDown("buildPlat", speed, distance)

    def stop(self) -> None:
        """停止运动"""
        PrinterAxis.get_instance().stop("buildPlat")
