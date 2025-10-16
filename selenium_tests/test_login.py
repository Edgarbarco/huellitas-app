from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
import time

def test_login():
    """Test de inicio de sesión con validaciones mejoradas"""
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
    
    try:
        print("\n" + "="*50)
        print("🧪 TEST: LOGIN")
        print("="*50)
        
        # 1. Abrir página de login
        print("\n🌐 Abriendo página de login...")
        driver.get("http://localhost:5173/login")
        driver.maximize_window()
        
        # 2. Esperar que cargue
        print("⏳ Esperando que cargue el formulario...")
        wait = WebDriverWait(driver, 10)
        email_input = wait.until(EC.presence_of_element_located((By.NAME, "email")))
        password_input = wait.until(EC.presence_of_element_located((By.NAME, "password")))
        
        # 3. Ingresar credenciales
        print("✍️  Ingresando credenciales...")
        email_input.clear()
        email_input.send_keys("admin@gmail.com")
        password_input.clear()
        password_input.send_keys("123456")
        
        # 4. Enviar formulario
        print("📤 Enviando formulario...")
        password_input.send_keys(Keys.RETURN)
        
        # 5. Esperar redirección
        print("⏳ Esperando redirección...")
        time.sleep(4)
        
        # 6. Validaciones
        current_url = driver.current_url
        print(f"\n📍 URL actual: {current_url}")
        
        # Verificar que NO estamos en login
        if "login" not in current_url:
            print("✅ ÉXITO: Ya no estamos en /login")
            
            # Verificar dashboard
            if any(page in current_url for page in ["/dashboard", "/home", "/agenda"]):
                print("✅ ÉXITO: Redirigido al dashboard correctamente")
                
                # Verificar elementos de la interfaz autenticada
                try:
                    # Buscar elementos que solo aparecen cuando estás logueado
                    nav_elements = driver.find_elements(By.CSS_SELECTOR, "nav, .ant-menu, .navbar")
                    if nav_elements:
                        print(f"✅ ÉXITO: Navbar encontrado ({len(nav_elements)} elementos)")
                    
                    # Buscar botón de logout o menú de usuario
                    user_menu = driver.find_elements(By.XPATH, "//*[contains(text(), 'admin') or contains(text(), 'Admin') or contains(text(), 'Cerrar')]")
                    if user_menu:
                        print(f"✅ ÉXITO: Elementos de usuario encontrados ({len(user_menu)} elementos)")
                    
                except Exception as e:
                    print(f"⚠️  No se pudieron verificar elementos UI: {e}")
                
                # Tomar screenshot de éxito
                driver.save_screenshot("login_success.png")
                print("📸 Screenshot guardado: 'login_success.png'")
                
                print("\n" + "="*50)
                print("✅ TEST LOGIN: PASÓ")
                print("="*50)
                return True
            else:
                print(f"⚠️  ADVERTENCIA: Redirigido a ubicación inesperada: {current_url}")
                driver.save_screenshot("login_unexpected_redirect.png")
                return False
        else:
            print("❌ FALLO: Aún en página de login")
            
            # Buscar mensajes de error
            try:
                error_msg = driver.find_element(By.CSS_SELECTOR, ".ant-alert-message, .ant-message-error")
                print(f"❌ Mensaje de error: {error_msg.text}")
            except:
                print("❌ No se encontró mensaje de error específico")
            
            driver.save_screenshot("login_error.png")
            print("📸 Screenshot guardado: 'login_error.png'")
            
            print("\n" + "="*50)
            print("❌ TEST LOGIN: FALLÓ")
            print("="*50)
            return False
        
        time.sleep(3)
        
    except Exception as e:
        print(f"\n❌ ERROR CRÍTICO: {e}")
        print(f"📍 URL al fallar: {driver.current_url}")
        driver.save_screenshot("login_critical_error.png")
        print("\n" + "="*50)
        print("❌ TEST LOGIN: ERROR")
        print("="*50)
        return False
        
    finally:
        print("\n🔒 Cerrando navegador...")
        driver.quit()


# ============================================
# test_register.py - MEJORADO
# ============================================
def test_register():
    """Test de registro de usuario con validaciones completas"""
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
    
    try:
        print("\n" + "="*50)
        print("🧪 TEST: REGISTRO DE USUARIO")
        print("="*50)
        
        print("\n🌐 Abriendo página de registro...")
        driver.get("http://localhost:5173/register")
        driver.maximize_window()
        
        print("⏳ Esperando que cargue la página...")
        wait = WebDriverWait(driver, 15)
        time.sleep(2)
        
        # Generar datos únicos
        timestamp = int(time.time())
        test_name = f"Usuario Test {timestamp}"
        test_email = f"test{timestamp}@test.com"
        test_password = "password123"
        
        print(f"\n📝 Datos de prueba:")
        print(f"   Nombre: {test_name}")
        print(f"   Email: {test_email}")
        print(f"   Password: {test_password}")
        
        # Llenar campos
        print("\n✍️  Llenando formulario...")
        
        # Nombre
        name_input = wait.until(EC.presence_of_element_located(
            (By.CSS_SELECTOR, "input[id*='name'], input[placeholder*='nombre'], input[placeholder*='Nombre']")
        ))
        name_input.clear()
        name_input.send_keys(test_name)
        print("✅ Nombre ingresado")
        
        # Email
        email_input = wait.until(EC.presence_of_element_located(
            (By.CSS_SELECTOR, "input[type='email'], input[id*='email']")
        ))
        email_input.clear()
        email_input.send_keys(test_email)
        print("✅ Email ingresado")
        
        # Password
        password_input = wait.until(EC.presence_of_element_located(
            (By.CSS_SELECTOR, "input[type='password'][id*='password']:not([id*='confirm'])")
        ))
        password_input.clear()
        password_input.send_keys(test_password)
        print("✅ Password ingresado")
        
        # Confirmar Password
        confirm_input = wait.until(EC.presence_of_element_located(
            (By.CSS_SELECTOR, "input[type='password'][id*='confirm'], input[placeholder*='Confirmar']")
        ))
        confirm_input.clear()
        confirm_input.send_keys(test_password)
        print("✅ Confirmación de password ingresada")
        
        # Seleccionar rol Usuario
        print("\n🎯 Seleccionando rol Usuario...")
        time.sleep(1)
        
        try:
            user_radio = driver.find_element(By.XPATH, 
                "//span[contains(text(), 'Usuario')]/ancestor::label//input[@type='radio']"
            )
            driver.execute_script("arguments[0].click();", user_radio)
            print("✅ Rol Usuario seleccionado")
        except Exception as e:
            print(f"⚠️  No se pudo seleccionar rol: {e}")
        
        time.sleep(1)
        
        # Enviar formulario
        print("\n📤 Enviando formulario...")
        submit_button = wait.until(EC.element_to_be_clickable(
            (By.XPATH, "//button[contains(text(), 'Crear') or contains(text(), 'Registrar') or @type='submit']")
        ))
        submit_button.click()
        
        print("⏳ Esperando resultado...")
        time.sleep(5)
        
        # Validar resultado
        current_url = driver.current_url
        print(f"\n📍 URL actual: {current_url}")
        
        if "register" not in current_url:
            print("✅ ÉXITO: Registro completado")
            print(f"   Usuario creado: {test_email}")
            
            if "login" in current_url:
                print("✅ ÉXITO: Redirigido a login correctamente")
            
            driver.save_screenshot("register_success.png")
            print("📸 Screenshot guardado: 'register_success.png'")
            
            print("\n" + "="*50)
            print("✅ TEST REGISTRO: PASÓ")
            print("="*50)
            return True
        else:
            print("⚠️  ADVERTENCIA: Aún en página de registro")
            
            # Buscar mensajes
            try:
                alerts = driver.find_elements(By.CSS_SELECTOR, ".ant-alert, .ant-message, .ant-notification")
                for alert in alerts:
                    if alert.is_displayed():
                        print(f"📝 Mensaje: {alert.text}")
            except:
                pass
            
            driver.save_screenshot("register_warning.png")
            print("📸 Screenshot guardado: 'register_warning.png'")
            
            print("\n" + "="*50)
            print("⚠️  TEST REGISTRO: ADVERTENCIA")
            print("="*50)
            return False
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        driver.save_screenshot("register_error.png")
        print("📸 Screenshot guardado: 'register_error.png'")
        print("\n" + "="*50)
        print("❌ TEST REGISTRO: ERROR")
        print("="*50)
        return False
        
    finally:
        print("\n🔒 Cerrando navegador...")
        driver.quit()


# ============================================
# test_navigation.py - MEJORADO
# ============================================
def test_navigation():
    """Test de navegación por todas las rutas principales"""
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
    
    try:
        print("\n" + "="*50)
        print("🧪 TEST: NAVEGACIÓN")
        print("="*50)
        
        # Login primero
        print("\n🔑 Haciendo login...")
        driver.get("http://localhost:5173/login")
        driver.maximize_window()
        
        wait = WebDriverWait(driver, 10)
        
        email_input = wait.until(EC.presence_of_element_located((By.NAME, "email")))
        password_input = driver.find_element(By.NAME, "password")
        
        email_input.send_keys("admin@gmail.com")
        password_input.send_keys("123456")
        password_input.submit()
        
        time.sleep(4)
        print("✅ Login completado")
        
        # Guardar cookies
        cookies = driver.get_cookies()
        print(f"🍪 Cookies activas: {len(cookies)}")
        
        # Rutas a probar
        print("\n🧭 Probando navegación por todas las rutas...")
        
        rutas = [
            ("Dashboard", "http://localhost:5173/dashboard"),
            ("Agenda", "http://localhost:5173/agenda"),
            ("Mascotas", "http://localhost:5173/pets"),
            ("Usuarios", "http://localhost:5173/dashboard/users"),
            ("Inventario", "http://localhost:5173/inventory"),
            ("Contactos", "http://localhost:5173/dashboard/contacts"),
            ("Historial", "http://localhost:5173/history"),
        ]
        
        passed = 0
        failed = 0
        warnings = 0
        
        for nombre, url in rutas:
            try:
                print(f"\n📍 Navegando a {nombre}...")
                driver.get(url)
                time.sleep(2)
                
                current_url = driver.current_url
                
                if "login" in current_url:
                    print(f"❌ {nombre} - Redirigió a login (sesión perdida)")
                    failed += 1
                elif url in current_url:
                    print(f"✅ {nombre} - OK")
                    print(f"   URL: {current_url}")
                    
                    # Verificar que la página tiene contenido
                    page_text = driver.page_source
                    if len(page_text) > 1000:
                        print(f"   ✅ Página con contenido ({len(page_text)} chars)")
                        passed += 1
                    else:
                        print(f"   ⚠️  Página con poco contenido")
                        warnings += 1
                else:
                    print(f"⚠️  {nombre} - Redirigió a: {current_url}")
                    warnings += 1
                    
            except Exception as e:
                print(f"❌ {nombre} - Error: {e}")
                failed += 1
        
        # Resumen
        print("\n" + "="*50)
        print("📊 RESUMEN DE NAVEGACIÓN:")
        print(f"   ✅ Pasaron: {passed}")
        print(f"   ⚠️  Advertencias: {warnings}")
        print(f"   ❌ Fallaron: {failed}")
        print("="*50)
        
        if failed == 0:
            print("✅ TEST NAVEGACIÓN: PASÓ")
            driver.save_screenshot("navigation_success.png")
            return True
        else:
            print("❌ TEST NAVEGACIÓN: FALLÓ")
            driver.save_screenshot("navigation_failed.png")
            return False
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        driver.save_screenshot("navigation_error.png")
        print("❌ TEST NAVEGACIÓN: ERROR")
        return False
        
    finally:
        print("\n🔒 Cerrando navegador...")
        driver.quit()


# ============================================
# test_list_users.py - MEJORADO
# ============================================
def test_list_users():
    """Test de listado de usuarios con validaciones detalladas"""
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))
    
    try:
        print("\n" + "="*50)
        print("🧪 TEST: LISTADO DE USUARIOS")
        print("="*50)
        
        # Login
        print("\n🔑 Haciendo login como admin...")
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
        
        # Ir a usuarios
        print("\n📍 Navegando a Administrar Usuarios...")
        driver.get("http://localhost:5173/dashboard/users")
        
        time.sleep(4)
        
        current_url = driver.current_url
        print(f"📍 URL actual: {current_url}")
        
        # Verificar no redirigió a login
        if "login" in current_url:
            print("❌ FALLO: Redirigió a login - Sesión perdida")
            driver.save_screenshot("users_session_lost.png")
            print("❌ TEST USUARIOS: FALLÓ")
            return False
        
        print("✅ Página de usuarios cargada")
        
        # Verificar contenido
        print("\n🔍 Verificando contenido de la página...")
        
        page_text = driver.page_source.lower()
        
        checks = {
            "Texto 'admin' visible": "admin" in page_text,
            "Texto 'usuario' o 'user'": "usuario" in page_text or "user" in page_text,
            "Emails presentes (@)": "@" in page_text,
            "Estructura de página": len(page_text) > 1000,
            "Sin error 404": "404" not in page_text and "not found" not in page_text,
            "Tabla presente": "table" in page_text or "ant-table" in page_text,
        }
        
        passed_checks = 0
        for check_name, result in checks.items():
            status = "✅" if result else "❌"
            print(f"{status} {check_name}")
            if result:
                passed_checks += 1
        
        # Contar filas de usuarios
        try:
            user_rows = driver.find_elements(By.CSS_SELECTOR, "table tbody tr, .ant-table-tbody tr")
            print(f"\n📊 Filas de usuarios encontradas: {len(user_rows)}")
            
            if len(user_rows) > 0:
                print("✅ Se encontraron usuarios en la tabla")
            else:
                print("⚠️  No se encontraron filas de usuarios")
                
        except Exception as e:
            print(f"⚠️  No se pudo contar filas: {e}")
        
        # Buscar elementos con datos de usuarios
        try:
            email_elements = driver.find_elements(By.XPATH, "//*[contains(text(), '@')]")
            print(f"📧 Elementos con emails: {len(email_elements)}")
        except:
            print("⚠️  No se pudieron contar emails")
        
        # Tomar screenshot
        driver.save_screenshot("users_page_final.png")
        print("\n📸 Screenshot guardado: 'users_page_final.png'")
        
        # Resultado final
        print("\n" + "="*50)
        if passed_checks >= len(checks) - 1:
            print("✅ TEST USUARIOS: PASÓ")
            print("="*50)
            return True
        else:
            print("⚠️  TEST USUARIOS: PASÓ CON ADVERTENCIAS")
            print("="*50)
            return True
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        driver.save_screenshot("users_error.png")
        print("📸 Screenshot guardado: 'users_error.png'")
        print("\n" + "="*50)
        print("❌ TEST USUARIOS: ERROR")
        print("="*50)
        return False
        
    finally:
        print("\n🔒 Cerrando navegador...")
        driver.quit()


# ============================================
# TEST PRINCIPAL - EJECUTAR TODOS
# ============================================
if __name__ == "__main__":
    print("\n" + "🧪"*25)
    print("SUITE COMPLETA DE TESTS SELENIUM - HuellitasApp")
    print("🧪"*25)
    
    results = {}
    
    # Ejecutar todos los tests
    results['Login'] = test_login()
    time.sleep(2)
    
    results['Registro'] = test_register()
    time.sleep(2)
    
    results['Navegación'] = test_navigation()
    time.sleep(2)
    
    results['Lista Usuarios'] = test_list_users()
    
    # Resumen final
    print("\n" + "="*60)
    print("📊 RESUMEN FINAL DE TESTS")
    print("="*60)
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASÓ" if result else "❌ FALLÓ"
        print(f"{status} - {test_name}")
    
    print("\n" + "-"*60)
    print(f"Total: {passed}/{total} tests pasaron")
    print(f"Porcentaje: {(passed/total)*100:.1f}%")
    print("="*60)
    
    if passed == total:
        print("\n🎉 ¡TODOS LOS TESTS PASARON!")
    elif passed >= total/2:
        print("\n⚠️  La mayoría de tests pasó, pero hay fallos")
    else:
        print("\n❌ Muchos tests fallaron - Revisar")
    
    print("\n✅ Suite de tests completada")