import { Show, SimpleShowLayout, TextField, FunctionField, type AnyString } from "react-admin";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);
const formatDate = (date: string) => {
  return dayjs.utc(date).tz("Asia/Taipei").format("YYYY/MM/DD HH:mm:ss");
};
const formatOnlyDate = (date: string) => {
  return dayjs.utc(date).tz("Asia/Taipei").format("YYYY/MM/DD");
};
const getThemeName = (theme: string) => {
  switch (theme) {
    case "birthday":
      return "生日聚餐";
    case "anniversary":
      return "紀念日聚餐";
    case "family":
      return "家庭聚餐";
    case "friends":
      return "朋友聚餐";
    case "business":
      return "商務聚餐";
    case "date":
      return "約會聚餐";
    default:
      return "無指定";
  }
};
const getStatus = (status: AnyString) => {
  switch (status) {
    case "active":
      return "預約成功";
    case "canceled":
      return "已取消";
    case "completed":
      return "已完成";
    case "no-show":
      return "預約未到"
    default:
      return "未知狀態";
  }
};
export const ReserveTodayShow = () => {
  return (
    <Show>
      <SimpleShowLayout>
        <TextField source="id" label="ID" />
        <TextField source="ord_number" label="訂單號碼" />
        <FunctionField
          render={(record) => formatDate(record.ord_time)}
          label="訂單時間"
        />
        <TextField source="user_id" label="使用者ID" />
        <TextField source="name" label="姓名" />
        <FunctionField
          render={(record) => formatOnlyDate(record.date)}
          label="日期"
        />
        <FunctionField
          render={(record) => record.time.slice(0, 5)}
          label="時間"
        />
        <TextField source="people" label="人數" />
        <FunctionField
          render={(record) => record?.remark ? record.remark : '無'}
          label="備註"
        />
        <FunctionField
          render={(record) => getThemeName(record.theme)}
          label="主題"
        />
        <TextField source="phone_number" label="手機" />
        <TextField source="email" label="信箱" />
        <FunctionField
          render={(record) => record?.food_allergy ? record.food_allergy : '無'}
          label="過敏"
        />
        <FunctionField
          render={(record) => getStatus(record.status)}
          label="狀態"
        />
        <FunctionField
          render={(record) => record?.cancel_time ? record.cancel_time : '--'}
          label="取消時間"
        />
      </SimpleShowLayout>
    </Show>
  );
};
