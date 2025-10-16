from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
import time

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))

try:
    print("🌐 Abriendo página de registro...")
    driver.get("http://localhost:5173/register")
    driver.maximize_window()
    
    print("⏳ Esperando que cargue la página...")
    time.sleep(3)  # Espera más tiempo
    
    wait = WebDriverWait(driver, 15)
    
    # Generar email único
    timestamp = int(time.time())
    test_email = f"test{timestamp}@test.com"
    
    print("✍️  Buscando y llenando campos...")
    
    # Esperar explícitamente cada campo
    name_input = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "input[id*='name'], input[placeholder*='nombre'], input[placeholder*='Nombre']")))
    name_input.send_keys("Usuario Selenium Test")
    
    email_input = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "input[type='email'], input[id*='email']")))
    email_input.send_keys(test_email)
    
    password_input = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "input[type='password'][id*='password']:not([id*='confirm'])")))
    password_input.send_keys("password123")
    
    confirm_input = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "input[type='password'][id*='confirm'], input[placeholder*='Confirmar']")))
    confirm_input.send_keys("password123")
    
    print("✅ Campos llenados")
    
    # Seleccionar rol Usuario
    print("🎯 Seleccionando rol Usuario...")
    time.sleep(1)
    
    try:
        # Buscar el radio de Usuario
        user_radio = driver.find_element(By.XPATH, "//span[contains(text(), 'Usuario')]/ancestor::label//input[@type='radio']")
        driver.execute_script("arguments[0].click();", user_radio)
        print("✅ Rol Usuario seleccionado")
    except Exception as e:
        print(f"⚠️  No se pudo seleccionar rol: {e}")
    
    time.sleep(1)
    
    # Enviar formulario
    print("📤 Buscando botón de envío...")
    submit_button = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), 'Crear') or @type='submit']")))
    submit_button.click()
    
    print("⏳ Esperando resultado...")
    time.sleep(5)
    
    current_url = driver.current_url
    print(f"📍 URL actual: {current_url}")
    
    if "register" not in current_url:
        print(f"✅ Registro exitoso con email: {test_email}")
    else:
        print("⚠️  Aún en página de registro - Posible error")
        driver.save_screenshot("error_register_detail.png")
        
        # Buscar mensajes de error
        try:
            alerts = driver.find_elements(By.CSS_SELECTOR, ".ant-alert, .ant-message")
            for alert in alerts:
                if alert.is_displayed():
                    print(f"⚠️  Mensaje: {alert.text}")
        except:
            pass
    
    time.sleep(2)

except Exception as e:
    print(f"❌ Error: {e}")
    driver.save_screenshot("error_register.png")
    print("📸 Screenshot guardado como 'error_register.png'")

finally:
    print("🔒 Cerrando navegador...")
    driver.quit()
    print("✅ Test completado")