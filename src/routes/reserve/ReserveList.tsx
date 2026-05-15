import {
  List,
  Datagrid,
  TextField,
  FunctionField,
  EditButton,
  TextInput,
  SelectInput,
  DateInput
} from "react-admin";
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
const getStatus = (status: string) => {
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
const reservationFilters = [
  <TextInput label="搜尋訂單" source="ord_number"  />,
  <TextInput label="搜尋姓名" source="name"  />,
  <DateInput label="搜尋日期" source="date" />,
  <TextInput label="搜尋手機" source="phone_number"  />,
  <SelectInput
    label="搜尋時間"
    source="time"
    choices={[
      { id: "11:00", name: "11:00" },
      { id: "11:30", name: "11:30" },
      { id: "12:00", name: "12:00" },
      { id: "12:30", name: "12:30" },
      { id: "13:00", name: "13:00" },
      { id: "13:30", name: "13:30" },
      { id: "14:00", name: "14:00" },
      { id: "17:00", name: "17:00" },
      { id: "17:30", name: "17:30" },
      { id: "18:00", name: "18:00" },
      { id: "18:30", name: "18:30" },
      { id: "19:00", name: "19:00" },
      { id: "19:30", name: "19:30" },
      { id: "20:00", name: "20:00" },
    ]}
  />,
  <SelectInput
    label="搜尋狀態"
    source="status"
    choices={[
      { id: "active", name: "預約成功" },
      { id: "completed", name: "已完成" },
      { id: "canceled", name: "已取消" },
      { id: "no-show", name: "預約未到" },
    ]}
  />,
];
export const ReserveList = () => (
  <List filters={reservationFilters}>
    <Datagrid
      rowClick="show"
      sx={{
        "& .RaDatagrid-row": {
          height: "50px",
        },
        "& .RaDatagrid-rowCell.column-remark": {
          maxWidth: 250,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        },
        "& .RaDatagrid-rowCell.column-remark > *": {
          display: "block",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        },
      }}
    >
      <TextField source="id" />
      <TextField source="ord_number" label="訂單號碼" />
      <TextField source="ord_time" label="訂單號碼"/>
      
      <FunctionField
        render={(record) => formatDate(record.ord_time)}
        label="訂單時間"
        sortBy="ord_time"
      />
      <TextField source="name" label="姓名" />
      <FunctionField
        render={(record) => formatOnlyDate(record.date)}
        label="預約日期"
        sortBy="date"
      />
      <FunctionField
        render={(record) => record.time.slice(0, 5)}
        label="時間"
        sortBy="time"
      />
      <TextField source="people" label="人數" />
      <TextField source="phone_number" label="手機" />
      <TextField source="email" label="信箱" />
      <FunctionField
        render={(record) => getStatus(record.status)}
        label="狀態"
        sortBy="status"
      />
      <FunctionField
        render={(record) => {
          if (record.status==='active') {
            return <EditButton record={record} />;
          }
          return null;
        }}
      />
    </Datagrid>
  </List>
);
