import { Admin, Resource } from "react-admin";
import { postOnlyDataProvider } from "./dataProvider";
import { authProvider } from "./auth/authProvider";
import LoginPage from "./LoginPage";
import { UserList, UserEdit, UserCreate } from "./routes/user";
import { ReserveList, ReserveShow, ReserveEdit } from "./routes/reserve";
import { ReservesManageList, ReservesManageEdit } from "./routes/reservesManage";
import { ReserveTodayList, ReserveTodayShow } from "./routes/reserveToday";
import { SystemCapacityEdit } from "./routes/systemCapacity";
import layout from "./layout";

export default function App() {
  return (
    <Admin
      dataProvider={postOnlyDataProvider}
      authProvider={authProvider}
      loginPage={LoginPage}
      layout={layout}
    >
      <Resource
        options={{ label: "用戶列表" }}
        name="users"
        list={UserList}
        edit={UserEdit}
        create={UserCreate}
      />
      <Resource
        options={{ label: "訂位列表" }}
        name="reserves"
        list={ReserveList}
        show={ReserveShow}
        edit={ReserveEdit}
      />
      <Resource
        options={{ label: "訂位設定" }}
        name="reservesManage"
        list={ReservesManageList}
        edit={ReservesManageEdit}
      />
      <Resource
        options={{ label: "容量設定" }}
        name="systemCapacity"
        edit={SystemCapacityEdit}
      />
      <Resource
        options={{ label: "當日訂位" }}
        name="reservesToday"
        list={ReserveTodayList}
        show={ReserveTodayShow}
      />
    </Admin>
  );
}
