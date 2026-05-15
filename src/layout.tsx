import { Layout, type LayoutProps } from 'react-admin';
import MyMenu from './MyMenu';

const MyLayout = (props: LayoutProps) => <Layout {...props} menu={MyMenu} />;

export default MyLayout;
