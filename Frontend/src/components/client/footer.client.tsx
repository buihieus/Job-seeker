import { Link } from 'react-router-dom';
import { FaReact } from 'react-icons/fa';
import styles from 'styles/client.module.scss';

const Footer = () => {
    return (
        <footer className={styles['footer-section']}>
            <div className={styles['container']}>
                <div className={styles['footer-inner']}>
                    <div className={styles['footer-brand']}>
                        <FaReact className={styles['footer-logo-icon']} />
                        <div>
                            <div className={styles['footer-title']}>IT Jobs Portal</div>
                            <div className={styles['footer-desc']}>
                                Kết nối Developer tài năng với doanh nghiệp công nghệ hàng đầu.
                            </div>
                        </div>
                    </div>
                    <div className={styles['footer-links']}>
                        <Link to="/">Trang chủ</Link>
                        <Link to="/job">Việc làm IT</Link>
                        <Link to="/company">Nhà tuyển dụng</Link>
                    </div>
                </div>
                <div className={styles['footer-bottom']}>
                    &copy; {new Date().getFullYear()} IT Jobs Portal. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
