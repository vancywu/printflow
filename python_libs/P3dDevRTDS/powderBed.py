from .PrinterAxis import PrinterAxis

class powderBed:
    """粉料缸类"""
    m_travel = 50.0  # 行程
    m_speed = 5.0    # 速度
    m_powderDistance = 0.2  # 上粉距离
    m_axis = PrinterAxis("powderBed")  # 传入轴名称
