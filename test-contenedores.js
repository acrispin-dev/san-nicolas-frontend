// Script temporal para probar la API de contenedores
console.log('🧪 Probando API de contenedores...');

// Simulamos una llamada a la API
fetch('http://localhost:8080/contenedores?page=0&pageSize=10', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    // Agrega aquí el token de autorización si es necesario
    // 'Authorization': 'Bearer tu-token-aqui'
  }
})
.then(response => {
  console.log('📡 Status de respuesta:', response.status);
  return response.json();
})
.then(data => {
  console.log('📦 Todos los contenedores:', data);
  if (data.data && Array.isArray(data.data)) {
    console.log('📊 Total de contenedores:', data.data.length);
    data.data.forEach((contenedor, index) => {
      console.log(`${index + 1}. ID: ${contenedor.id}, Código: ${contenedor.codigo}`);
    });
  }
})
.catch(error => {
  console.error('❌ Error:', error);
});
