class PrinterAxis:
    """
    打印机运动轴单例类

    提供通用的运动轴操作接口，作为单例模式实现。

    Attributes:
        _instance (PrinterAxis): 单例实例
        _initialized (bool): 是否已初始化
    """

    _instance = None
    _initialized = False

    def __new__(cls):
        """重写 __new__ 方法实现单例模式"""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        """初始化方法"""
        if not self._initialized:
            # 初始化逻辑
            self._initialized = True

    def isOrigin(self, axis_type: str) -> bool:
        """检查是否在原点位置"""
        print(f"[INFO] [{axis_type}] 检查是否在原点位置")
        return True

    def isFar(self, axis_type: str) -> bool:
        """检查是否在远端位置"""
        print(f"[INFO] [{axis_type}] 检查是否在远端位置")
        return True

    def isIdle(self, axis_type: str) -> bool:
        """检查是否处于空闲状态"""
        print(f"[INFO] [{axis_type}] 检查是否处于空闲状态")
        return True

    def getPosition(self, axis_type: str) -> float:
        """获取当前位置"""
        print(f"[INFO] [{axis_type}] 获取当前位置")
        return 0.0

    def moveFar(self, axis_type: str, speed: float) -> None:
        """向远端运动（指定速度）"""
        print(f"[INFO] [{axis_type}] 向远端运动，速度：{speed}")

    def moveFar(self, axis_type: str, speed: float, distance: float) -> None:
        """向远端运动（指定速度和距离）"""
        print(f"[INFO] [{axis_type}] 向远端运动，速度：{speed}，距离：{distance}")

    def moveOrigin(self, axis_type: str, speed: float) -> None:
        """向原点运动（指定速度）"""
        print(f"[INFO] [{axis_type}] 向原点运动，速度：{speed}")

    def moveOrigin(self, axis_type: str, speed: float, distance: float) -> None:
        """向原点运动（指定速度和距离）"""
        print(f"[INFO] [{axis_type}] 向原点运动，速度：{speed}，距离：{distance}")

    def moveUp(self, axis_type: str, speed: float) -> None:
        """向上运动（指定速度）"""
        print(f"[INFO] [{axis_type}] 向上运动，速度：{speed}")

    def moveUp(self, axis_type: str, speed: float, distance: float) -> None:
        """向上运动（指定速度和距离）"""
        print(f"[INFO] [{axis_type}] 向上运动，速度：{speed}，距离：{distance}")

    def moveDown(self, axis_type: str, speed: float) -> None:
        """向下运动（指定速度）"""
        print(f"[INFO] [{axis_type}] 向下运动，速度：{speed}")

    def moveDown(self, axis_type: str, speed: float, distance: float) -> None:
        """向下运动（指定速度和距离）"""
        print(f"[INFO] [{axis_type}] 向下运动，速度：{speed}，距离：{distance}")

    def stop(self, axis_type: str) -> None:
        """停止运动"""
        print(f"[INFO] [{axis_type}] 停止运动")
