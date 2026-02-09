import React, { useState } from 'react';
import {
    Form,
    Input,
    Button,
    Checkbox,
    Card,
    Divider,
    message,
    Row,
    Col,
    Typography,
    Space,
    Alert
} from 'antd';
import {
    MailOutlined,
    LockOutlined,
    GoogleOutlined,
    FacebookOutlined,
    GithubOutlined,
    UserOutlined
} from '@ant-design/icons';
import axios from 'axios';
import styles from './login.less';
import CaptchaInput from './captcha';
import { encrypt } from '@/utils/jsencrypt.js'
import Cookies from "js-cookie"
import { userInfoAtom } from '@/atoms/userAtom.js'
import { useAtom } from 'jotai';
import { history } from 'umi';

const { Title, Text, Link } = Typography;

const Login = ({ }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [captchaId, setCaptchaId] = useState<string>('');
    const [userInfo, setUserInfo] = useAtom(userInfoAtom)

    const getCaptchaImg = () => {
        axios({
            method: 'get',
            url: '/captchaImage'
        }).then(res => {

        })
    }

    // 处理表单提交
    const handleSubmit = async (values: any) => {
        console.log(values)
        setLoading(true);
        setLoginError('');
        axios({
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            method: 'post',
            url: '/api/login',
            data: {
                username: values.username,
                password: values.password,
                code: values.captcha,
                uuid: captchaId
            }
        }).then(res => {
            if (values.rememberMe) {
                Cookies.set("username", values.username, { expires: 30 })
                Cookies.set("password", encrypt(values.password), { expires: 30 })
                Cookies.set('rememberMe', values.rememberMe, { expires: 30 })
            } else {
                Cookies.remove("username")
                Cookies.remove("password")
                Cookies.remove('rememberMe')
            }
            console.log(res)
            setLoading(false)
            if (res?.data?.code === 200) {
                message.success("登录成功")
                setUserInfo({
                    username: values.username,
                    token: res?.data?.token
                })
                localStorage.setItem('hz-token', res.data?.token);
                console.log('userAtom', userInfo)
                axios.defaults.headers.common['Authorization'] = `Bearer ${res.data?.token}`;
                history.push('/home')
            } else {
                message.error(res?.data?.msg)
            }
        })

    };

    // 处理表单提交失败
    const handleSubmitFailed = (errorInfo: any) => {
        console.log('表单验证失败:', errorInfo);
    };

    const handleCaptchaChange = (newCaptchaId: string) => {
        setCaptchaId(newCaptchaId);
        form.setFieldsValue({ captcha: '' });
    };

    return (
        <div className= { styles.loginContainer } >
        <Card className={ styles.loginCard }>
            <div className={ styles.loginHeader }>
                <Space direction="vertical" size = "small" align = "center" style = {{ width: '100%' }
}>
    <Title level={ 2 } className = "login-title" > 欢迎使用项目流程管理系统 </Title>
        < Text type = "secondary" > 请输入您的账号密码登录系统 </Text>
            </Space>
            </div>

{
    loginError && (
        <Alert
                        message="登录失败"
    description = { loginError }
    type = "error"
    showIcon
    className = "error-alert"
    closable
    onClose = {() => setLoginError('')
}
                    />
                )}

<Form
                    form={ form }
name = "login"
layout = "vertical"
onFinish = { handleSubmit }
onFinishFailed = { handleSubmitFailed }
autoComplete = "off"
className = "login-form"
initialValues = {{ rememberMe: true }}
                >
    <Form.Item
                        label="账号"
name = "username"
rules = {
    [
        { required: true, message: '请输入您的账号' },
                        ]}
    >
    <Input
                            prefix={ <UserOutlined /> }
placeholder = "请输入您的账号"
size = "large"
disabled = { loading }
    />
    </Form.Item>

    < Form.Item
label = "密码"
name = "password"
rules = {
    [
        { required: true, message: '请输入您的密码' },
        { min: 6, message: '密码至少需要6个字符' }
    ]}
    >
    <Input.Password
                            prefix={ <LockOutlined /> }
placeholder = "请输入您的密码"
size = "large"
disabled = { loading }
    />
    </Form.Item>
    < Form.Item
label = "验证码"
name = "captcha"
rules = {
    [
        { required: true, message: '请输入验证码' },
                        ]}
    >
    <CaptchaInput
                            value={ form.getFieldValue('captcha') }
onChange = {(value: string) => form.setFieldsValue({ captcha: value })}
onCaptchaChange = { handleCaptchaChange }
disabled = { loading }
loading = { loading }
    />
    </Form.Item>

    < Form.Item >
    <Row justify="space-between" align = "middle" >
        <Col>
        <Form.Item name="rememberMe" valuePropName = "checked" noStyle >
            <Checkbox disabled={ loading }> 记住我 </Checkbox>
                </Form.Item>
                </Col>
                < Col >
                <Button
                                    type="link"
//   onClick={onNavigateToForgotPassword}
disabled = { loading }
className = "forgot-password-btn"
    >
    忘记密码？
</Button>
    </Col>
    </Row>
    </Form.Item>

    < Form.Item >
    <Button
                            type="primary"
htmlType = "submit"
size = "large"
loading = { loading }
block
className = "login-btn"
    >
    { loading? '登录中...': '登录' }
    </Button>
    </Form.Item>
    </Form>



    < div className = "register-section" >
        <Text type="secondary" > 还没有账户？</Text>
            < Button
type = "link"
// onClick={onNavigateToRegister}
disabled = { loading }
className = "register-btn"
    >
    立即注册
    </Button>
    </div>
    </Card>
    </div>
    );
};

export default Login;