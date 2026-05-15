import {
  Edit,
  SimpleForm,
  NumberInput,
  useNotify,
  useRefresh,
  TextInput,
  DateInput,
} from "react-admin";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);
const formatOnlyDate = (date: string) => {
  return dayjs.utc(date).tz("Asia/Taipei").format("YYYY-MM-DD");
};
export const ReservesManageEdit = () => {
  const notify = useNotify();
  const refresh = useRefresh();
  return (
    <Edit
      mutationMode="pessimistic"
      mutationOptions={{
        onSuccess: () => {
          notify("更新成功", { type: "success" });
          refresh(); // 重新抓資料
        },
        onError: (error) =>
          notify(`更新失敗：${error.message}`, { type: "error" }),
      }}
      transform={(data) => {
        const { id, date, time_slot, max_capacity } = data;
        return {
          id,
          date: formatOnlyDate(date),
          time_slot: time_slot.slice(0, 5),
          max_capacity,
        };
      }}
    >
      <SimpleForm>
        <DateInput source="date" label="日期" />
        <TextInput
          source="time_slot"
          label="時間"
          slotProps={{
            input: {
              readOnly: true,
            },
          }}
          format={(value) => value.slice(0, 5)}
        />
        <NumberInput source="max_capacity" label="最大容量" />
      </SimpleForm>
    </Edit>
  );
};
