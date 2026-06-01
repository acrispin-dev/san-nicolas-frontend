// Test rápido para verificar la instanciación del servicio
console.log('=== TEST DE CONTENEDOR SERVICE ===');

// Simular la clase
class ContenedorService {
  constructor() {
    this.baseUrl = '/contenedores';
    console.log('Constructor llamado, baseUrl:', this.baseUrl);
  }
  
  create(data) {
    console.log('Método create llamado');
    console.log('this.baseUrl:', this.baseUrl);
    console.log('typeof this:', typeof this);
    console.log('this instanceof ContenedorService:', this instanceof ContenedorService);
    return this.baseUrl;
  }
}

// Instanciar igual que en tu código
const contenedorService = new ContenedorService();

console.log('=== PRUEBA 1: Llamada directa ===');
console.log('Resultado:', contenedorService.create({ codigo: 'TEST' }));

console.log('=== PRUEBA 2: Destructuring ===');
const { create } = contenedorService;
try {
  console.log('Resultado:', create({ codigo: 'TEST' }));
} catch (error) {
  console.log('Error con destructuring:', error.message);
}

console.log('=== PRUEBA 3: Con bind ===');
const boundCreate = contenedorService.create.bind(contenedorService);
console.log('Resultado con bind:', boundCreate({ codigo: 'TEST' }));

console.log('=== PRUEBA 4: Arrow function ===');
const arrowCreate = (data) => contenedorService.create(data);
console.log('Resultado con arrow:', arrowCreate({ codigo: 'TEST' }));
