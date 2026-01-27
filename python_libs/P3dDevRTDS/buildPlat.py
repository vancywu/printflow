from .PrinterAxis import PrinterAxis

class buildPlat:
    """成型缸类"""
    m_travel = 100.0  # 行程
    m_speed = 10.0    # 速度
    m_layerMoveDistance = 0.1  # 层移距离
    m_axis = PrinterAxis("buildPlat")  # 传入轴名称