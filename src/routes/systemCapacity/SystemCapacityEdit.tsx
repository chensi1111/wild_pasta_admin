import { Edit, SimpleForm, NumberInput, useNotify, useRefresh } from "react-admin";

export const SystemCapacityEdit = () => {
  const notify = useNotify();
  const refresh = useRefresh();

  return (
    <Edit
      title="容量設定"
      id="1"
      mutationMode="pessimistic"
      mutationOptions={{
        onSuccess: () => {
          notify("更新成功", { type: "success" });
          refresh();
        },
        onError: (error) => notify(`更新失敗：${error.message}`, { type: "error" }),
      }}
    >
      <SimpleForm>
        <NumberInput source="dafault_reserve_max_capacity" label="訂位預設最大容量" />
        <NumberInput source="default_takeout_capacity" label="外帶預設最大容量" />
      </SimpleForm>
    </Edit>
  );
};
