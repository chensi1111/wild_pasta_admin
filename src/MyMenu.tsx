import { Menu, MenuItemLink } from 'react-admin';
import { useState } from 'react';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';

const MyMenu = () => {
    const [openUsers, setOpenUsers] = useState(false);
    const [openReserves, setOpenReserves] = useState(false);
    const [openSystems, setOpenSystems] = useState(false);

    return (
        <Menu>
            <MenuItemLink
                to="#"
                primaryText="用戶管理"
                leftIcon={<PeopleIcon />}
                onClick={() => setOpenUsers(!openUsers)}
            />
            {openUsers && [
                <MenuItemLink key="users-list" to="/users" primaryText="用戶列表" />,
                <MenuItemLink key="users-create" to="/users/create" primaryText="新增用戶" />,
            ]}

            <MenuItemLink
                to="#"
                primaryText="訂位管理"
                leftIcon={<AssignmentIcon/>}
                onClick={() => setOpenReserves(!openReserves)}
            />
            {openReserves && [
                <MenuItemLink key="reserves-list" to="/reserves" primaryText="訂位列表" />,
                <MenuItemLink key="reserves-manage" to="/reservesManage" primaryText="訂位設定" />,
                <MenuItemLink key="reserves-today" to="/reservesToday" primaryText="當日訂位" />,
            ]}
            <MenuItemLink
                to="#"
                primaryText="系統管理"
                leftIcon={<SettingsSuggestIcon/>}
                onClick={() => setOpenSystems(!openSystems)}
            />
            {openSystems && [
                <MenuItemLink key="systemCapacity-edit" to="/systemCapacity/1" primaryText="容量設定" />,
            ]}
        </Menu>
    );
};

export default MyMenu;
