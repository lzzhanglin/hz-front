import styles from './index.less';
import axios from 'axios';

axios.defaults.baseURL = '/api';

export default function IndexPage() {
  return (
    <div>
      <h1 className={styles.title}>Page index</h1>
    </div>
  );
}
