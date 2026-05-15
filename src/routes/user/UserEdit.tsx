import { Edit, SimpleForm, TextInput,useNotify,useRefresh } from "react-admin";

export const UserEdit = () => {
  const notify = useNotify();
  const refresh =useRefresh()
  return (
  <Edit mutationMode="pessimistic"
  mutationOptions={{
    onSuccess: () => {
      notify('更新成功', { type: 'success' });
      refresh(); // 重新抓資料
    },
    onError: (error) => notify(`更新失敗：${error.message}`, { type: 'error' }),
  }} >
    <SimpleForm>
      <TextInput source="name" />
      <TextInput source="email" />
      <TextInput source="phone" />
      <TextInput source="point" />
    </SimpleForm>
  </Edit>
  )
};