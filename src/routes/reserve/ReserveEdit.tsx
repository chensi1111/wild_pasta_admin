import {
  Edit,
  SimpleForm,
  TextInput,
  DateInput,
  NumberInput,
  SelectInput,
  useDataProvider,
  FormDataConsumer,
  required,
  maxLength,
  useNotify,
  useRedirect,
  type DataProvider
} from "react-admin";
import { useEffect, useState } from "react";

type AvailableTimeProvider = DataProvider & {
  getAvailableTime: (
    resource: string,
    param: { date: string },
  ) => Promise<{ data: { rows: TimeSlotRow[] } }>;
};

type TimeSlotRow = {
  time_slot: string;
  reserved: number;
  max_capacity: number;
};

type TimeChoice = { id: string; name: string };
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone';
dayjs.extend(utc);
dayjs.extend(timezone);
const formatOnlyDate = (date:string) => {
    return dayjs.utc(date).tz('Asia/Taipei').format('YYYY-MM-DD')
};
const validatePhone = (value: string) => {
  const phoneRegex = /^(09\d{8}|0\d{1,3}-?\d{6,8})$/;
  if (!phoneRegex.test(value))
    return "格式錯誤";
  return undefined;
};
const validateEmail = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value))
    return "格式錯誤";
  return undefined;
};
const validateDate = (value: string | Date) => {
  const selected = dayjs(value);
  const today = dayjs().startOf("day"); 
  const maxDate = today.add(3, "month").endOf("day"); 

  if (selected.isBefore(today)) {
    return "無效的日期";
  }
  if (selected.isAfter(maxDate)) {
    return "只開放三個月內預約";
  }

  return undefined;
};

const TimeSelectorInner = ({
  dataProvider,
  date,
}: {
  dataProvider: AvailableTimeProvider;
  date: string | undefined;
}) => {
  const [choices, setChoices] = useState<TimeChoice[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!date) {
      setChoices([]);
      return;
    }
    const getTimeSlots = async () => {
      try {
        setLoading(true);
        const { data } = await dataProvider.getAvailableTime("reserves", {
          date,
        });
        const formattedChoices = data.rows.map((time) => ({
          id: time.time_slot,
          name: `${time.time_slot.slice(0, 5)} (${time.reserved}/${time.max_capacity})`,
        }));
        setChoices(formattedChoices);
      } catch (error) {
        console.error("載入可用時段錯誤:", error);
        setChoices([]);
      } finally {
        setLoading(false);
      }
    };
    getTimeSlots();
  }, [dataProvider, date]);

  return (
    <SelectInput
      source="time"
      label="時間"
      choices={choices}
      isLoading={loading}
      validate={[required('必填')]}
    />
  );
};

const TimeSelector = ({ dataProvider }: { dataProvider: AvailableTimeProvider }) => (
  <FormDataConsumer>
    {({ formData }) => (
      <TimeSelectorInner
        dataProvider={dataProvider}
        date={formData?.date ? formatOnlyDate(formData.date) : undefined}
      />
    )}
  </FormDataConsumer>
);

export const ReserveEdit = () => {
  const dataProvider = useDataProvider() as AvailableTimeProvider;
  const notify = useNotify();
  const redirect =useRedirect()
  return (
    <Edit mutationMode="pessimistic"
    mutationOptions={{
    onSuccess: () => {
      notify('更新成功', { type: 'success' });
      redirect('/reserves'); 
    },
    onError: (error) => notify(`更新失敗：${error.message}`, { type: 'error' }),
  }} 
    transform={(data) => {
        const {name,date,people,time,remark,theme,phone_number,email,food_allergy,status} = data;
        return { name, date:formatOnlyDate(date), people, time: time.slice(0, 5), remark, theme, phone_number, email, food_allergy,status };
      }}>
      <SimpleForm mode="onChange">
        <TextInput source="name" label="姓名" validate={[required('必填'),maxLength(20, "最多20個字")]} />
        <DateInput source="date" label="日期" validate={[required('必填'),validateDate]}/>
        <NumberInput source="people" label="人數" validate={[required('必填')]} />
        <TimeSelector dataProvider={dataProvider} />
        <TextInput source="remark" label="備註" validate={maxLength(100, "最多100個字")} />
        <SelectInput
            source="theme"
            label="主題"
            choices={[
             { id: "birthday", name: "生日聚餐" },
             { id: "anniversary", name: "紀念日聚餐" },  
             { id: "family", name: "家庭聚餐" },  
             { id: "friends", name: "朋友聚餐" },  
             { id: "business", name: "商務聚餐" },  
             { id: "date", name: "約會聚餐" },  
             ]}
        />
        <TextInput source="phone_number" label="手機" validate={[required('必填'),validatePhone]} />
        <TextInput source="email" label="信箱" validate={[required('必填'),validateEmail]} />
        <TextInput source="food_allergy" label="過敏"validate={maxLength(50, "最多50個字")} />
        <SelectInput 
          label="狀態"
          source="status"
          choices={[
            { id: "active", name: "預約成功" },
            { id: "completed", name: "已完成" },
            { id: "canceled", name: "已取消" },
            { id: "no-show", name: "預約未到" },
          ]}
        />
      </SimpleForm>
    </Edit>
  );
};
