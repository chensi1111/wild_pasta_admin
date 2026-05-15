import { List, Datagrid, TextField} from "react-admin";

export const UserList = () => (
  <List>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="user_id" label='使用者ID'/>
      <TextField source="account" label='帳號'/>
      <TextField source="name" label='姓名'/>
      <TextField source="email" label='信箱'/>
      <TextField source="phone" label='手機'/>
      <TextField source="point" label='點數'/>
    </Datagrid>
  </List>
);