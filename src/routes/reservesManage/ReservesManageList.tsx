import { List, Datagrid, TextField,FunctionField,TextInput,DateInput,SelectInput} from "react-admin";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);
const formatOnlyDate = (date: string) => {
  return dayjs.utc(date).tz("Asia/Taipei").format("YYYY/MM/DD");
};
const reservationFilters = [
  <DateInput label="搜尋日期" source="date" />,
  <TextInput label="搜尋容量" source="max_capacity"  />,
  <SelectInput
    label="搜尋時間"
    source="time_slot"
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
];
export const ReservesManageList = () => (
  <List filters={reservationFilters}>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <FunctionField
         render={(record) => formatOnlyDate(record.date)}
         label="日期"
      />
      <FunctionField
         render={(record) => record.time_slot.slice(0,5)}
         label="時間"
      />
      <TextField source="max_capacity" label='最大容量'/>
    </Datagrid>
  </List>
);