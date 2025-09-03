from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import subprocess
import tempfile
import os
import platform
import json
import traceback

app = Flask(__name__)
CORS(app)  # 允许跨域请求

@app.route('/api/python/run', methods=['POST'])
def run_code():
    try:
        # 获取代码和解释器配置
        data = request.get_json()
        code = data.get('code', '')
        interpreter_settings = data.get('interpreterSettings', {})
        
        if not code:
            return jsonify({
                'success': False,
                'output': '',
                'error': '代码不能为空'
            })

        # 根据解释器设置执行代码
        return execute_code_with_selected_interpreter(code, interpreter_settings)
    except Exception as e:
        return jsonify({
            'success': False,
            'output': '',
            'error': str(e)
        })

def execute_code_with_selected_interpreter(code, interpreter_settings):
    """使用用户选择的解释器执行代码"""
    try:
        # 创建临时文件来存储代码
        with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False, encoding='utf-8') as temp:
            temp.write(code)
            temp_file_path = temp.name
        
        try:
            # 构建执行命令
            command = build_command(temp_file_path, interpreter_settings)
            
            print(f"执行命令: {command}")
            
            # 执行命令并捕获输出
            result = subprocess.run(
                command,
                capture_output=True,
                text=True,
                timeout=5  # 设置5秒超时
            )
            
            # 检查执行结果
            if result.returncode == 0:
                output = result.stdout or '代码执行成功，无输出'
                return jsonify({
                    'success': True,
                    'output': output
                })
            else:
                # 合并标准输出和错误输出
                error_output = f"标准输出: {result.stdout}\n错误输出: {result.stderr}" if result.stderr else result.stdout
                return jsonify({
                    'success': False,
                    'output': result.stdout,
                    'error': error_output
                })
        finally:
            # 无论执行成功与否，都删除临时文件
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
    except subprocess.TimeoutExpired:
        return jsonify({
            'success': False,
            'output': '',
            'error': '代码执行超时（5秒）'
        })
    except Exception as e:
        error_msg = traceback.format_exc()
        return jsonify({
            'success': False,
            'output': '',
            'error': str(e)
        })

def build_command(temp_file_path, interpreter_settings):
    """根据解释器设置构建执行命令"""
    # 获取解释器设置参数
    interpreter_type = interpreter_settings.get('interpreterType', 'local')
    python_path = interpreter_settings.get('pythonPath', '')
    conda_path = interpreter_settings.get('condaPath', '')
    conda_env = interpreter_settings.get('condaEnv', 'base')
    auto_detect = interpreter_settings.get('autoDetect', True)
    
    # 如果是Windows系统
    is_windows = platform.system() == 'Windows'
    
    if auto_detect or interpreter_type == 'local':
        # 使用本地Python解释器
        if python_path:
            # 如果指定了Python路径，使用它
            if is_windows:
                return [python_path, temp_file_path]
            else:
                return [python_path, temp_file_path]
        else:
            # 否则使用系统默认Python
            if is_windows:
                return ['python', temp_file_path]
            else:
                return ['python3', temp_file_path]
    elif interpreter_type == 'conda':
        # 使用Conda环境
        conda_exe = conda_path if conda_path else ('conda.exe' if is_windows else 'conda')
        
        if is_windows:
            # Windows系统下的Conda命令格式
            return ['cmd', '/c', conda_exe, 'run', '-n', conda_env, 'python', temp_file_path]
        else:
            # 非Windows系统下的Conda命令格式
            return ['bash', '-c', f'{conda_exe} run -n {conda_env} python {temp_file_path}']
    else:
        # 默认使用系统Python
        if is_windows:
            return ['python', temp_file_path]
        else:
            return ['python3', temp_file_path]

if __name__ == '__main__':
    app.run(port=5000, debug=True)
