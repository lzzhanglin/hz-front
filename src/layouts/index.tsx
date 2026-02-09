import React, { useEffect, useState } from 'react';
import {
  ContainerOutlined,
  FileOutlined,
  HomeOutlined,
  ProjectOutlined,
  LineChartOutlined,
  UserOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Breadcrumb, Layout, Menu, message, Avatar, Dropdown, Button, Popconfirm } from 'antd';
import { history, Link } from 'umi';
import axios from 'axios';
import styles from './index.less';

const { Header, Content, Footer, Sider } = Layout;

type MenuItem = Required<MenuProps>['items'][number];

// 生成菜单项
function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
  } as MenuItem;
}

// 菜单配置
const menuItems: MenuItem[] = [
  getItem('主页', 'home', <HomeOutlined />),
  getItem('客户', 'client', <UserOutlined />),
  getItem('合同', 'contract', <ContainerOutlined />),
  getItem('项目', 'project', <ProjectOutlined />),
  getItem('任务', 'task', <CheckCircleOutlined />),
  getItem('统计', 'stat', <LineChartOutlined />),
  getItem('字典', 'dict', <FileTextOutlined />),
  getItem('系统', 'sys', <SettingOutlined />),
];



interface AppLayoutProps {
  children?: React.ReactNode;
}


const token = localStorage.getItem('hz-token');
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

const AppLayout: React.FC<AppLayoutProps> = (props) => {
  const [collapsed, setCollapsed] = useState(false);
  const [userInfo, setUserInfo] = useState<{ userName?: string; nickName?: string, avatar?: string}>({});
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // 处理菜单点击
  const handleMenuClick: MenuProps['onClick'] = (e) => {
    console.log('menu click ', e);
    setSelectedKeys([e.key]);
    history.push(`/${e.key}`);
  };

  // 处理用户菜单点击
  const handleUserMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case 'profile':
        history.push('/profile');
        break;
      case 'settings':
        history.push('/settings');
        break;
      // logout现在由Popconfirm直接处理，这里不需要再处理
    }
  };

  // 退出登录确认
  const handleLogoutConfirm = async () => {
    setLogoutLoading(true);
    try {
      // 发送退出登录请求
      const response = await axios.post('/api/logout');
      
      if (response.data.code === 200 || response.status === 200) {
        // 清除本地存储的token
        localStorage.removeItem('hz-token');
        
        // 清除axios默认头部
        delete axios.defaults.headers.common['Authorization'];
        
        message.success('已成功退出登录');
        
        // 跳转到登录页
        history.push('/login');
      } else {
        // 即使后端返回失败，也清除本地token（安全考虑）
        localStorage.removeItem('hz-token');
        delete axios.defaults.headers.common['Authorization'];
        message.warning('已退出登录');
        history.push('/login');
      }
    } catch (error: any) {
      console.error('退出登录失败:', error);
      // 即使是网络错误或请求失败，也清除本地token（安全考虑）
      localStorage.removeItem('hz-token');
      delete axios.defaults.headers.common['Authorization'];
      message.info('退出失败，请重新登录');
      history.push('/login');
    } finally {
      setLogoutLoading(false);
    }
  };

  // 处理用户菜单项渲染（确保Popconfirm能正常工作）
  const renderUserMenuItems = () => {
    return [
      {
        key: 'profile',
        label: '个人中心',
        icon: <UserOutlined />,
      },
      {
        key: 'settings',
        label: '设置',
        icon: <SettingOutlined />,
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        label: (
          <Popconfirm
            title="确定要退出登录吗？"
            description="您将需要重新登录才能访问系统"
            onConfirm={handleLogoutConfirm}
            okText="确定"
            cancelText="取消"
            placement="bottomRight"
            okButtonProps={{ loading: logoutLoading }}
          >
            <span style={{ color: '#ff4d4f' }}>
              退出登录
            </span>
          </Popconfirm>
        ),
        icon: <LogoutOutlined style={{ color: '#ff4d4f' }} />,
      },
    ];
  };

  // 初始化
  useEffect(() => {
    // 从本地存储获取token并设置到axios默认头部
    // const token = localStorage.getItem('hz-token');
    // console.log('获取存储的token', token);
    
    // if (token) {
    //   axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    //   // 获取用户信息
      
    // } else {
    //   console.warn('未找到token，请先登录');
    //   history.push('/login');
    // }
    axios.get('api/getInfo')
        .then(res => {
          console.log('用户信息:', res);
          if (res.data.code === 401) {
            message.error('请先登录');
            history.push('/login');
          } else if (res.data.user) {
            setUserInfo(res.data.user);
          }
        })
        .catch(error => {
          console.error('获取用户信息失败:', error);
          if (error.response?.status === 401) {
            message.error('登录已过期，请重新登录');
            history.push('/login');
          }
        });

    // 根据当前路径设置选中菜单
    const pathname = window.location.pathname;
    const currentKey = pathname.split('/').pop() || 'home';
    setSelectedKeys([currentKey]);
  }, []);

  // 面包屑配置（可以根据实际路由配置）
  const breadcrumbItems = [
    { title: <Link to="/home">首页</Link> },
    { title: '当前页面' },
  ];

  return (
    <Layout className={styles.layoutWrapper}>
      <Sider
        width={240}
        collapsedWidth={60}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        className={styles.siderContainer}
        trigger={null} // 隐藏默认触发器
      >
        <div className={styles.logoContainer}>
          <h1 className={`${styles.logoText} ${collapsed ? styles.collapsedLogo : ''}`}>
            管理系统
          </h1>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKeys}
          items={menuItems}
          onClick={handleMenuClick}
          className={styles.menuContainer}
        />
      </Sider>
      
      <Layout>
        <Header className={styles.headerContainer}>
          <div className={styles.headerLeft}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: '16px', width: 48, height: 48 }}
            />
            <Breadcrumb 
              items={breadcrumbItems} 
              className={styles.breadcrumbContainer}
            />
          </div>
          
          <div className={styles.headerRight}>
            <Dropdown menu={{ items: renderUserMenuItems(), onClick: handleUserMenuClick }}>
              <div className={styles.userInfo}>
                <Avatar 
                  src={userInfo.avatar || 'https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.png'}
                  size="default"
                />
                {!collapsed && (
                  <span className={styles.userName}>
                    {userInfo.nickName || '管理员1'}
                  </span>
                )}
              </div>
            </Dropdown>
          </div>
        </Header>
        
        <Content className={styles.contentContainer}>
          <div className={styles.pageContainer}>
            {props.children}
          </div>
        </Content>
        
        <Footer className={styles.footerContainer}>
          管理系统 ©{new Date().getFullYear()} Created by Your Company
        </Footer>
      </Layout>
    </Layout>
  );
};

export default AppLayout;