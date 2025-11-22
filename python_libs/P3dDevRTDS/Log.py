class Log:
    """
    日志记录类，用于记录不同级别的日志信息

    Attributes:
        module_name (str): 模块名称
        flow_name (str): 流程名称
    """

    def __init__(self, module_name: str, flow_name: str):
        """
        初始化日志记录器

        Args:
            module_name: 模块名称
            flow_name: 流程名称
        """
        self.module_name = module_name
        self.flow_name = flow_name

    def info(self, message: str) -> None:
        """
        记录信息级别日志

        Args:
            message: 要记录的信息内容
        """
        print(f"[INFO] [{self.module_name}.{self.flow_name}] {message}")

    def debug(self, message: str) -> None:
        """
        记录调试级别日志

        Args:
            message: 要记录的调试信息
        """
        print(f"[DEBUG] [{self.module_name}.{self.flow_name}] {message}")

    def warning(self, message: str) -> None:
        """
        记录警告级别日志

        Args:
            message: 要记录的警告信息
        """
        print(f"[WARNING] [{self.module_name}.{self.flow_name}] {message}")

    def error(self, message: str) -> None:
        """
        记录错误级别日志

        Args:
            message: 要记录的错误信息
        """
        print(f"[ERROR] [{self.module_name}.{self.flow_name}] {message}")

