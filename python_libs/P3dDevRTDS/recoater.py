from .PrinterAxis import PrinterAxis

class recoater:
    """铺粉车类"""
    m_travel = 200.0   # 总行程
    m_travel1 = 100.0  # 行程1
    m_speed1 = 15.0    # 铺粉1速度
    m_speed2 = 20.0    # 铺粉2速度
    m_axis = PrinterAxis("recoater")  # 传入轴名称
