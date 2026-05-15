import {
  List,
  Datagrid,
  TextField,
  FunctionField,
  TextInput,
  SelectInput
} from "react-admin";
import { IconButton, Menu, MenuItem } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useState } from "react";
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
const reservationFilters = [
  <TextInput label="搜尋訂單" source="ord_number"  />,
  <TextInput label="搜尋姓名" source="name"  />,
  <TextInput label="搜尋手機" source="phone_number"  />,
  <TextInput label="搜尋人數" source="people"  />,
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
    <SelectInput
    label="搜尋主題"
    source="theme"
    choices={[
      { id: "birthday", name: "生日聚餐" },
      { id: "anniversary", name: "紀念日聚餐" },
      { id: "family", name: "家庭聚餐" },
      { id: "friends", name: "朋友聚餐" },
      { id: "business", name: "商務聚餐" },
      { id: "date", name: "約會聚餐" },
    ]}
  />,
];
type ReserveTodayRecord = { status?: string; [key: string]: unknown };
const RowMenu = ({ record }: { record: ReserveTodayRecord }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation(); // 阻止 rowClick
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  const handleCheckin = () => {
    console.log("報到", record);
    handleClose();
  };

  const handleCancel = () => {
    console.log("取消", record);
    handleClose();
  };

  return (
    <>
      <IconButton size="small" onClick={handleClick}>
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        {record.status === "active" && <MenuItem onClick={handleCheckin}>報到</MenuItem>}
        <MenuItem onClick={handleCancel}>取消</MenuItem>
      </Menu>
    </>
  );
};
export const ReserveTodayList = () => (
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
      <TextField source="ord_number" label="訂單號碼" />
      <TextField source="name" label="姓名" />
      <FunctionField
        render={(record) => record.time.slice(0, 5)}
        label="時間"
        sortBy="time"
      />
      <TextField source="people" label="人數" />
      <FunctionField
        render={(record) => getThemeName(record.theme)}
        label="主題"
        sortBy="theme"
      />
      <TextField source="remark" label="備註" />
      <TextField source="food_allergy" label="過敏" />
      <TextField source="phone_number" label="手機" />
      <FunctionField
        render={(record) => getStatus(record.status)}
        label="狀態"
        sortBy="status"
      />
      <FunctionField
  label="操作"
  render={(record) => <RowMenu record={record} />}
/>
      
    </Datagrid>
  </List>
);
