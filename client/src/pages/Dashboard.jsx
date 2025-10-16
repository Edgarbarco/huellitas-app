import React, { useEffect, useState } from 'react';
import { message, Avatar, Typography, Card } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import Sidebar from '../components/Sidebar';
import { Outlet, useLocation } from 'react-router-dom';

const NAVBAR_HEIGHT = 64;
const SIDEBAR_WIDTH = 250;

const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const storedData = JSON.parse(localStorage.getItem('userData'));
        const token = storedData?.userToken;
        if (!token) throw new Error('No hay token');

        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:9000'}/api/users/me`, config);
        const data = await response.json();

        setUserData(data.user || data);
        message.success("Datos del usuario cargados exitosamente");
      } catch (error) {
        message.error("Error al cargar los datos del usuario");
      }
    };

    fetchUserData();
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '' }}>
      {/* Navbar arriba, fijo */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          width: '100%',
          zIndex: 100,
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          boxShadow: '0 2px 8px #00000010',
          padding: '0 32px',
          height: NAVBAR_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Typography.Title level={3} style={{ margin: 0, color: '#1890ff', letterSpacing: 1 }}>
          <img
              src="https://cdn-icons-png.flaticon.com/512/616/616408.png"
              alt="logo"
              style={{ width: 40, height: 40, marginRight: 3 }}
            />
          HuellitasApp
        </Typography.Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar size={40} icon={<UserOutlined />} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Typography.Text strong>
              {userData?.name || 'Cargando...'}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 13 }}>
              {userData?.email || ''}
            </Typography.Text>
          </div>
        </div>
      </div>
      {/* Sidebar debajo del navbar */}
      <Sidebar />
      {/* Contenido principal */}
      <div
        style={{
          marginLeft: SIDEBAR_WIDTH,
          padding: 0,
          paddingTop: NAVBAR_HEIGHT,
          minHeight: 'calc(100vh - 64px)',
          background: '',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: location.pathname === "/dashboard" ? "center" : "flex-start"
        }}
      >
        {location.pathname === "/dashboard" ? (
          <div style={{
            width: '100%',
            height: 'calc(100vh - 64px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Card
              style={{
                maxWidth: 600,
                width: '100%',
                borderRadius: 16,
                boxShadow: "0 4px 24px #00000015",
                background: "linear-gradient(135deg, #e0f7fa 0%, #fff 100%)",
                border: "none",
                overflow: "hidden"
              }}
              bodyStyle={{ padding: 40, textAlign: "center" }}
            >
              <div style={{ marginBottom: 24 }}>
                <img
                  src="https://cdn-icons-png.flaticon.com/512/616/616408.png"
                  alt="Bienvenida"
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: "50%",
                    boxShadow: "0 4px 24px #1890ff33",
                    marginBottom: 16,
                    transition: "transform 0.3s",
                    filter: "drop-shadow(0 0 12px #1890ff66)"
                  }}
                  className="welcome-img"
                />
              </div>
              <Typography.Title level={2} style={{ color: "#1890ff", marginBottom: 8 }}>
                ¡Bienvenido{userData?.name ? `, ${userData.name}` : ''}!
              </Typography.Title>
              <Typography.Text style={{ fontSize: 18, color: "#555" }}>
                Este es el panel principal de <b>HuellitasApp</b>.<br />
                Administra tu inventario, usuarios y el historial de citas de manera sencilla y rápida.<br />
                ¡Gracias por ser parte de nuestra comunidad!
              </Typography.Text>
            </Card>
          </div>
        ) : (
          <div style={{ padding: 20, width: '100%' }}>
            <Outlet />
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;