import React from 'react';
import { Card, Typography } from 'antd';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph } = Typography;

const DashboardPage = () => {
  const { userData } = useAuth();

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
      }}
    >
      {/* Card principal */}
      <Card
        style={{
          maxWidth: 900,
          width: '100%',
          textAlign: 'center',
          borderRadius: 20,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}
        bodyStyle={{ padding: '60px 40px' }}
      >
        {/* Emoji de perrito */}
        <div style={{ fontSize: 100, marginBottom: 30 }}>🐶</div>

        {/* Título de bienvenida */}
        <Title level={2} style={{ color: '#1890ff', marginBottom: 20 }}>
          ¡Bienvenido, {userData?.name || 'Usuario'}!
        </Title>

        {/* Descripción */}
        <Paragraph style={{ fontSize: 18, color: '#555', marginBottom: 0 }}>
          Este es el panel principal de <strong>HuellitasApp</strong>.
          <br />
          Administra tu inventario, usuarios y el historial de citas de manera sencilla y rápida.
          <br /><br />
          ¡Gracias por ser parte de nuestra comunidad!
        </Paragraph>
      </Card>
    </div>
  );
};

export default DashboardPage;