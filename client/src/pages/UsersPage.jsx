import React, { useEffect, useState } from "react";
import { Table, Button, Input, message, Tag, Switch, Card, Space, Typography, Popconfirm } from "antd";
import { UserOutlined, SearchOutlined, DeleteOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title } = Typography;

const UsersPage = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const storedData = JSON.parse(localStorage.getItem('userData'));
      const token = storedData?.userToken;
      if (!token) throw new Error('No hay token');

      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  const usersArray = Array.isArray(res.data.data) ? res.data.data : [];
  setUsuarios(usersArray);
  setFiltered(usersArray);
    } catch {
      message.error("Error al cargar usuarios");
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try {
      const storedData = JSON.parse(localStorage.getItem('userData'));
      const token = storedData?.userToken;
      if (!token) throw new Error('No hay token');

      await axios.delete(`${import.meta.env.VITE_API_URL}/api/users/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      message.success("Usuario eliminado");
      fetchUsuarios();
    } catch {
      message.error("Error al eliminar usuario");
    }
  };

  const handleToggleEstado = async (id, currentStatus) => {
    try {
      const storedData = JSON.parse(localStorage.getItem('userData'));
      const token = storedData?.userToken;
      if (!token) throw new Error('No hay token');

      await axios.patch(
        `${import.meta.env.VITE_API_URL}/api/users/${id}/estado`,
        { activo: !currentStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      message.success("Estado actualizado");
      fetchUsuarios();
    } catch {
      message.error("Error al actualizar estado");
    }
  };

  useEffect(() => {
    fetchUsuarios();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    const filteredData = Array.isArray(usuarios)
      ? usuarios.filter(u =>
          u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
        )
      : [];
    setFiltered(filteredData);
  }, [search, usuarios]);

  const columns = [
    {
      title: "",
      dataIndex: "avatar",
      width: 50,
      render: () => <UserOutlined style={{ fontSize: 22, color: "#1890ff" }} />
    },
    { title: "Nombre", dataIndex: "name" },
    { title: "Correo", dataIndex: "email" },
    {
      title: "Rol",
      dataIndex: "role",
      render: (role) =>
        <Tag color={role === "admin" ? "geekblue" : "green"} style={{ fontWeight: 500 }}>
          {role === "admin" ? "Administrador" : "Usuario"}
        </Tag>
    },
    {
      title: "Estado",
      dataIndex: "activo",
      render: (activo, record) => (
        <Switch
          checked={activo}
          checkedChildren="Activo"
          unCheckedChildren="Inactivo"
          onChange={() => handleToggleEstado(record._id, activo)}
        />
      )
    },
    {
      title: "Acciones",
      align: "center",
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="¿Seguro que deseas eliminar este usuario?"
            onConfirm={() => handleDelete(record._id)}
            okText="Sí"
            cancelText="No"
          >
            <Button danger type="primary" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Card
        style={{
          maxWidth: 950,
          margin: "0 auto",
          borderRadius: 12,
          boxShadow: "0 2px 12px #00000010"
        }}
        bodyStyle={{ padding: 24 }}
      >
        <Title level={2} style={{ marginBottom: 24, textAlign: "center" }}>
          Administrar Usuarios
        </Title>
        <Input
          prefix={<SearchOutlined />}
          placeholder="Buscar por nombre o correo..."
          style={{ marginBottom: 24, maxWidth: 350 }}
          value={search}
          onChange={e => setSearch(e.target.value)}
          allowClear
        />
        <Table
          rowKey="_id"
          loading={loading}
          columns={columns}
          dataSource={Array.isArray(filtered) ? filtered : []}
          scroll={{ x: true }}
          pagination={{ pageSize: 6, showSizeChanger: false }}
          bordered
        />
      </Card>
    </div>
  );
};

export default UsersPage;