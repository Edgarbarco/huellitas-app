import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Button, Divider } from 'antd';
import { useAuth } from '../contexts/AuthContext';

const SIDEBAR_WIDTH = 250;
const NAVBAR_HEIGHT = 64;

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{
      width: SIDEBAR_WIDTH,
      height: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
      background: '#ffff',
      position: 'fixed',
      left: 0,
      top: NAVBAR_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      <div>
        <Menu
          mode="vertical"
          style={{ height: '100%', borderRight: 0 }}
          defaultSelectedKeys={['1']}
        >
          <Menu.Item key="1">
            <Link to="/dashboard">Inicio</Link>
          </Menu.Item>
          <Menu.Item key="2">
            <Link to="/dashboard/inventory">Inventario</Link>
          </Menu.Item>
          <Menu.Item key="3">
            <Link to="/dashboard/users">Administrar Usuarios</Link>
          </Menu.Item>
          <Menu.Item key="4">
            <Link to="/dashboard/history">Historial de Citas</Link>
          </Menu.Item>
          <Menu.Item key="5">
            <Link to="/dashboard/agenda">Agenda</Link>
          </Menu.Item>
          <Menu.Item key="6">
            <Link to="/dashboard/contacts">Contactos</Link>
          </Menu.Item>
        </Menu>
      </div>
      <div style={{ padding: 16 }}>
        <Divider />
        <Button type="primary" danger block onClick={handleLogout}>
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;