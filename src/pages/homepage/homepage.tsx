import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin } from 'antd';
import { ProjectOutlined, TeamOutlined, EditOutlined, ArrowUpOutlined } from '@ant-design/icons';
import styles from './homepage.less';
import axios from 'axios';

// 定义数据类型接口
interface ProjectStatsData {
  responsibleProjects: number;
  participatedProjects: number;
  updatedClues: number;
}

const userStat: React.FC = () => {
  // 初始化数据状态
  const [statsData, setStatsData] = useState<ProjectStatsData>({
    responsibleProjects: 0,
    participatedProjects: 0,
    updatedClues: 0
  });
  
  const [loading, setLoading] = useState<boolean>(true);

  // 模拟API调用获取数据
  useEffect(() => {
      setLoading(true);
      axios({
        url: '/api/common/getStatInfo',
        method:'GET'
      }).then(res=>{
        console.log("0000", res)
        setLoading(false)
      })

  }, []);

  // 统计数据配置
  const statsConfig = [
    {
      key: 'responsibleProjects',
      title: '负责的项目',
      value: statsData.responsibleProjects,
      icon: <ProjectOutlined />,
      color: '#1890ff',
      prefix: null,
      suffix: '个',
      description: '由我主要负责的项目'
    },
    {
      key: 'participatedProjects',
      title: '参与的项目',
      value: statsData.participatedProjects,
      icon: <TeamOutlined />,
      color: '#52c41a',
      prefix: null,
      suffix: '个',
      description: '我参与协作的项目'
    },
    {
      key: 'updatedClues',
      title: '更新的线索',
      value: statsData.updatedClues,
      icon: <EditOutlined />,
      color: '#722ed1',
      prefix: <ArrowUpOutlined />,
      suffix: '条',
      description: '最近更新的线索数量'
    }
  ];

  return (
    <div className={styles.projectStatsContainer}>
      <div className={styles.statsHeader}>
        <h2 className={styles.statsTitle}>项目统计概览</h2>
        <p className={styles.statsSubtitle}>实时展示您的项目参与情况</p>
      </div>

      {loading ? (
        <div className={styles.loadingContainer}>
          <Spin size="large" tip="数据加载中..." />
        </div>
      ) : (
        <Row gutter={[24, 24]} className={styles.statsCardsRow}>
          {statsConfig.map((stat) => (
            <Col xs={24} sm={12} lg={8} key={stat.key}>
              <Card 
                className={styles.statCard}
                hoverable
                variant={'borderless'}
                style={{ 
                  borderLeft: `4px solid ${stat.color}`,
                  borderRadius: '8px'
                }}
              >
                <div className={styles.statCardContent}>
                  <div className={styles.statIconWrapper} style={{ backgroundColor: `${stat.color}15` }}>
                    {React.cloneElement(stat.icon, { 
                      style: { 
                        color: stat.color, 
                        fontSize: '24px' 
                      } 
                    })}
                  </div>
                  
                  <div className={styles.statInfo}>
                    <Statistic
                      title={
                        <div className={styles.statTitle}>
                          <span className={styles.statTitleText}>{stat.title}</span>
                          <span className={styles.statDescription}>{stat.description}</span>
                        </div>
                      }
                      value={stat.value}
                      valueStyle={{ 
                        color: stat.color, 
                        fontSize: '32px',
                        fontWeight: 600 
                      }}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                    />
                    
                    <div className={styles.statTrend}>
                      <span className={styles.trendText}>
                        {stat.key === 'updatedClues' ? '本月更新' : '当前活跃'}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <div className={styles.statsFooter}>
        <p className={styles.updateTime}>数据更新于: {new Date().toLocaleDateString()}</p>
      </div>
    </div>
  );
};

export default userStat;