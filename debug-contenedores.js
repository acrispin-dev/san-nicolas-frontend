// Script para verificar contenedores directamente
console.log('🔍 Verificando contenedores en la API...');

// Función para hacer llamada con token
async function checkContenedores() {
    const token = localStorage.getItem('token');
    console.log('🔐 Token encontrado:', !!token);
    
    if (!token) {
        console.log('❌ No hay token. Por favor, inicia sesión primero.');
        return;
    }
    
    try {
        // Prueba 1: Sin parámetros
        console.log('📡 Prueba 1: GET /contenedores (sin parámetros)');
        const response1 = await fetch('http://localhost:8080/contenedores', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('📊 Status:', response1.status);
        const data1 = await response1.json();
        console.log('📦 Respuesta completa:', data1);
        
        if (data1.data) {
            console.log('📋 Contenedores encontrados:', data1.data.length);
            data1.data.forEach((c, i) => {
                console.log(`${i + 1}. ID: ${c.id}, Código: ${c.codigo}, Naviera: ${c.naviera}`);
            });
        }
        
        // Prueba 2: Con parámetros de paginación
        console.log('\n📡 Prueba 2: GET /contenedores con paginación');
        const response2 = await fetch('http://localhost:8080/contenedores?page=0&pageSize=100', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('📊 Status con paginación:', response2.status);
        const data2 = await response2.json();
        console.log('📦 Respuesta con paginación:', data2);
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

// Ejecutar la verificación
checkContenedores();
