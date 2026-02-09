import React from 'react';
import {Link, history} from 'umi'
import styles from './404.less';
import { Button } from 'antd';

const NotFound: React.FC = () => {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>404</h1>
        <p className={styles.message}>抱歉，您访问的页面不存在</p>
        <p className={styles.description}>
          可能页面已被移除、重命名或暂时不可用
        </p>
        <Link to='/home' className={styles.link} onClick={()=> history.push('/home')}>
          返回首页
        </Link>
      </div>
    </div>
  );
};

export default NotFound;