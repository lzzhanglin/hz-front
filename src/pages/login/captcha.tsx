import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, Space, Spin, message, Image } from 'antd';
import { ReloadOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import styles from './captcha.less';

interface CaptchaInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onCaptchaChange?: (captchaId: string) => void;
  disabled?: boolean;
  loading?: boolean;
}

interface CaptchaData {
  msg: string;
  img: string;  // 这里应该是完整的 Base64 图片 URL
  code: number;
  captchaEnabled: boolean;
  uuid: string;
}

const fetchCaptcha = async (): Promise<CaptchaData> => {
  try {
    const timestamp = Date.now();
    const response = await fetch(`/api/captchaImage?t=${timestamp}`, {
      method: 'GET',
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    });
    
    if (!response.ok) {
      throw new Error(`验证码请求失败: ${response.status}`);
    }
    
    // 解析 JSON 响应
    const result = await response.json();
    
    if (result.code !== 200) {
      throw new Error(result.msg || '验证码获取失败');
    }
    
    // 确保 img 字段包含正确的 Base64 图片 URL
    let imgUrl = result.img;
    
    // 如果 img 字段不包含 data:image/ 前缀，添加它
    if (imgUrl && !imgUrl.startsWith('data:image/')) {
      imgUrl = `data:image/jpeg;base64,${imgUrl}`;
    }
    
    // 返回符合 CaptchaData 接口的对象
    return {
      msg: result.msg || '',
      img: imgUrl,
      code: result.code,
      captchaEnabled: result.captchaEnabled,
      uuid: result.uuid
    };
    
  } catch (error) {
    console.error('获取验证码失败:', error);
    throw error;
  }
};

const CaptchaInput: React.FC<CaptchaInputProps> = ({ 
  value = '', 
  onChange, 
  onCaptchaChange, 
  disabled = false, 
  loading: externalLoading = false 
}) => {
  const [captchaData, setCaptchaData] = useState<CaptchaData>({
    img: '',
    uuid: '',
    code: 0,
    captchaEnabled: false,
    msg: ''
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [showImage, setShowImage] = useState<boolean>(true);
  const inputRef = useRef<any>(null);
  
  // 初始化时获取验证码
  useEffect(() => {
    loadCaptcha();
    
    // 组件卸载时清理 object URL
    return () => {
      if (captchaData.img) {
        URL.revokeObjectURL(captchaData.img);
      }
    };
  }, []);
  
  // 加载验证码
  const loadCaptcha = async (): Promise<void> => {
    setLoading(true);
    try {
      const result = await fetchCaptcha();
      
      // 清理旧的 object URL
      if (captchaData.img) {
        URL.revokeObjectURL(captchaData.img);
      }
      
      setCaptchaData(result);
      
      if (onCaptchaChange) {
        onCaptchaChange(result.uuid);
      }
      
      if (onChange) {
        onChange('');
      }
      
      message.success('验证码已刷新');
    } catch (error: any) {
      message.error('获取验证码失败，请重试');
      console.error('加载验证码失败:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // 处理验证码输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value.toUpperCase();
    onChange && onChange(value);
  };
  
  // 切换图片显示
  const toggleImageDisplay = (): void => {
    setShowImage(!showImage);
  };
  
  // 点击验证码图片刷新
  const handleImageClick = (): void => {
    if (!disabled && !loading && !externalLoading) {
      loadCaptcha();
    }
  };
  
  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter' && inputRef.current) {
      inputRef.current.blur();
    }
    
    // 按 F5 刷新验证码
    if (e.key === 'F5') {
      e.preventDefault();
      loadCaptcha();
    }
  };
  
  const isLoading = loading || externalLoading;
  
  return (
    <div className={styles.captchaContainer}>
      <div className={styles.captchaInputWrapper}>
        <Input
          ref={inputRef}
          placeholder="请输入验证码"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
          size="large"
          maxLength={6}
          allowClear
          className={styles.captchaInput}
        />
        
        <Space className={styles.captchaActions} size="small">
          <Button
            type="text"
            icon={showImage ? <EyeInvisibleOutlined /> : <EyeOutlined />}
            onClick={toggleImageDisplay}
            disabled={disabled || isLoading || !captchaData.img}
            title={showImage ? '隐藏验证码' : '显示验证码'}
            className={styles.captchaToggleBtn}
          />
          
          <Button
            type="text"
            icon={<ReloadOutlined />}
            onClick={loadCaptcha}
            disabled={disabled || loading || externalLoading}
            loading={loading}
            title="刷新验证码"
            className={styles.captchaRefreshBtn}
          />
        </Space>
      </div>
      
      <div className={styles.captchaImageWrapper}>
        {loading ? (
          <div className={styles.captchaLoading}>
            <Spin size="small" />
            <span>加载中...</span>
          </div>
        ) : (
          showImage && captchaData.img && (
            <div 
              className={styles.captchaImageContainer}
              onClick={handleImageClick}
              title="点击刷新验证码"
            >
              <Image
                src={captchaData.img}
                alt="验证码"
                preview={false}
                className={styles.captchaImage}
                style={{
                  cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
                  opacity: disabled || isLoading ? 0.6 : 1
                }}
              />
              <div className={styles.captchaImageOverlay}>
                <ReloadOutlined className={styles.refreshIcon} />
              </div>
            </div>
          )
        )}
        
        {!showImage && !loading && (
          <div className={styles.captchaHiddenHint}>
            验证码已隐藏，点击显示按钮查看
          </div>
        )}
      </div>
      
      <div className={styles.captchaHints}>
        <span>不区分大小写</span>
        <span>•</span>
        <span>看不清可点击图片刷新</span>
        <span>•</span>
        <span>按F5键快速刷新</span>
      </div>
    </div>
  );
};

export default CaptchaInput;