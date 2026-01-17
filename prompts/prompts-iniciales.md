# Prompts Iniciales - Tests Unitarios para Inserción de Candidatos

## Descripción del ejercicio
Crear una suite de tests unitarios en Jest para la funcionalidad de insertar candidatos en base de datos, cubriendo dos familias de tests: validación de datos del formulario y guardado en base de datos con mock de Prisma.

---

## Prompt 1: Generación inicial de tests

### Contexto
Necesitaba crear los tests unitarios cubriendo las dos familias requeridas: validación de datos y persistencia en BD. Agregué al contexto de Cursor los archivos validator.ts, candidateService.ts y Candidate.ts.

### Prompt utilizado
```
## Contexto
Proyecto ATS (Applicant Tracking System) con arquitectura por capas.
Necesito crear tests unitarios para la funcionalidad de insertar candidatos.

## Archivos relevantes (agrégalos al contexto de Cursor):
- src/application/validator.ts → validaciones de datos
- src/application/services/candidateService.ts → servicio de inserción
- src/domain/models/Candidate.ts → modelo con método save()

## Tarea
Crear archivo `src/tests/tests-iniciales.test.ts` con tests unitarios para:

### FAMILIA 1: Validación de datos (validateCandidateData)
Tests para verificar que la validación funciona correctamente:
- ✅ Candidato válido con datos mínimos (firstName, lastName, email)
- ✅ Candidato válido con todos los campos opcionales
- ❌ Rechaza nombre muy corto (< 2 caracteres)
- ❌ Rechaza nombre con caracteres inválidos (números, símbolos)
- ❌ Rechaza email inválido
- ❌ Rechaza teléfono inválido (no empieza por 6, 7 o 9)
- ❌ Rechaza fecha con formato incorrecto

### FAMILIA 2: Guardado en base de datos (addCandidate)
Tests con mock de Prisma para no tocar la BD real:
- ✅ Guarda candidato correctamente y retorna el candidato con ID
- ❌ Lanza error si el email ya existe (código P2002)
- ❌ Lanza error si falla la validación antes de guardar

## Requisitos técnicos
- Usar Jest con TypeScript
- Mockear PrismaClient para tests de persistencia (jest.mock)
- Estructura: describe() para cada familia, it() para cada caso
- Importar desde rutas relativas correctas
```

### Resultado
Cursor generó el archivo completo con 10 tests organizados en dos bloques describe(). Los tests de validación funcionaron correctamente, pero los tests de persistencia fallaron por problemas con el mock de PrismaClient.

---

## Prompt 2: Corrección del mock de Prisma

### Contexto
Los tests de persistencia fallaban con el error "prisma.candidate.create is not a function" porque PrismaClient se instancia a nivel de módulo y el mock no se aplicaba correctamente.

### Prompt utilizado
```
## Problema
El mock de PrismaClient no funciona porque se instancia al cargar el módulo.

## Solución
Mockear directamente el modelo Candidate y su método save().

## Código corregido - reemplaza TODO el archivo tests-iniciales.test.ts:

[Código completo con mocks de Candidate, Education, WorkExperience y Resume]
```

### Resultado
Cursor aplicó la corrección mockeando los modelos directamente en lugar de PrismaClient. Todos los 10 tests pasaron correctamente.

---

## Resumen de archivos generados/modificados
- `src/tests/tests-iniciales.test.ts` - Suite de tests unitarios (10 tests)

## Comandos ejecutados
```bash
# Configuración inicial (ejercicio anterior)
npm install
npx ts-jest config:init

# Ejecución de tests
npm test
```

## Notas adicionales
- Se aplicó el patrón de mockear los modelos de dominio directamente en lugar de PrismaClient para evitar problemas con la instanciación a nivel de módulo.
- Los tests cubren las dos familias requeridas: 7 tests de validación + 3 tests de persistencia.
- El mock incluye los modelos Education, WorkExperience y Resume aunque no se testean directamente, para evitar errores de importación.
