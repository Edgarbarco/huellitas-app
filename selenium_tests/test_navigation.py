from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
import time

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))

try:
    # Login
    print("🔑 Haciendo login...")
    driver.get("http://localhost:5173/login")
    driver.maximize_window()
    
    wait = WebDriverWait(driver, 10)
    
    email_input = wait.until(EC.presence_of_element_located((By.NAME, "email")))
    password_input = driver.find_element(By.NAME, "password")
    
    email_input.send_keys("admin@gmail.com")
    password_input.send_keys("123456")
    password_input.submit()
    
    time.sleep(4)
    print("✅ Login exitoso")
    
    # Guardar las cookies después del login
    cookies = driver.get_cookies()
    print(f"🍪 Cookies guardadas: {len(cookies)}")
    
    # Probar navegación manteniendo la sesión
    print("\n🧭 Probando navegación (con sesión activa)...")
    
    rutas = [
        ("Dashboard", "http://localhost:5173/dashboard"),
        ("Usuarios", "http://localhost:5173/dashboard/users"),
        ("Inventario", "http://localhost:5173/inventory"),
        ("Agenda", "http://localhost:5173/agenda"),
        ("Mascotas", "http://localhost:5173/pets"),
    ]
    
    for nombre, url in rutas:
        try:
            print(f"\n📍 Navegando a {nombre}...")
            
            # Navegar directamente (las cookies ya están cargadas)
            driver.get(url)
            time.sleep(2)
            
            current_url = driver.current_url
            
            # Verificar que NO fue redirigido a login
            if "login" in current_url:
                print(f"❌ {nombre} - Redirigió a login (sesión perdida)")
            elif url in current_url:
                print(f"✅ {nombre} - Cargó correctamente")
                print(f"   URL: {current_url}")
            else:
                print(f"⚠️  {nombre} - Redirigió a: {current_url}")
                
        except Exception as e:
            print(f"❌ Error al navegar a {nombre}: {e}")
    
    print("\n⏳ Esperando 3 segundos...")
    time.sleep(3)

except Exception as e:
    print(f"❌ Error general: {e}")
    driver.save_screenshot("error_navigation.png")

finally:
    print("\n🔒 Cerrando navegador...")
    driver.quit()
    print("✅ Test completado")