# BookCloud: biblioteca personal de lectura en AWS

Proyecto final de **Cloud Computing** (Universidad de Antioquia, 2026).

Marginalia es una aplicación web donde el usuario registra los libros que ha leído, edita su información, agrega notas de lectura y marca sus favoritos. Los libros se muestran como un estante con los lomos de pie.

- **Aplicación publicada:** `https://https://d2o50gymu1yek5.cloudfront.net/`
- **Video demostrativo:** `https://drive.google.com/file/d/1yb6BXMVT1aCKXcMZ1xyF7OfN0H_WRuwa/view?usp=drive_link`
- **Integrantes:** `Juan Andrés Rivera`, `Brahiam Acosta Bedoya`, `Kevin Estrada del Valle`

---

## Arquitectura simplificada

```
Usuario ──► CloudFront ──► S3 privado (frontend React)
   │
   └──────► API Gateway (HTTP API) ──► 9 funciones Lambda ──► DynamoDB
                                        (un rol IAM por función)
                                              │
                                              └──► CloudWatch ──► SNS ──► correo

VPC personalizada ──► subred pública ──► EC2 de pruebas
```

El diagrama completo está en `docs/arquitectura.png`.

---

## Estructura del repositorio

```
.
├── backend/          API serverless y su infraestructura como código
├── frontend/         Aplicación web (React + Vite)
├── docs/             Diagrama y documento técnico
├── README.md
└── .gitignore
```

### `backend/`: API serverless

Contiene la lógica del servidor y la definición de la infraestructura que la soporta.

| Archivo          | Para qué sirve                                                        |
| ---------------- | --------------------------------------------------------------------- |
| `handler.js`     | Código de las funciones Lambda (libros, favoritos y notas de lectura) |
| `serverless.yml` | **Infraestructura como código** con Serverless Framework              |
| `package.json`   | Dependencias del backend                                              |

Lo que se despliega desde `serverless.yml`:

- **API Gateway (HTTP API)** con CORS restringido al dominio de CloudFront.
- **9 funciones Lambda**, una por funcionalidad (`runtime nodejs24.x`, arquitectura arm64).
- **Un rol IAM por función**, con solo las acciones de DynamoDB que esa función necesita (menor privilegio).
- **Tabla DynamoDB** con facturación por uso.

### `frontend/`: aplicación web

Aplicación de una sola página hecha con **React + Vite**, con las páginas, los componentes y los estilos separados.

- `src/` contiene el código de la aplicación.
- `src/services/librosService.js` es el único punto de conexión con el backend.
- La URL de la API se configura con la variable de entorno `VITE_API_URL` (archivo `.env`).

### `docs/`: documentación

Diagrama de arquitectura y el documento técnico.

---

## Construcción de la infraestructura

La infraestructura se reparte en dos partes:

| Recurso                                               | Cómo se creó                | Dónde está               |
| ----------------------------------------------------- | --------------------------- | ------------------------ |
| API Gateway, Lambda, DynamoDB y roles IAM             | Infraestructura como código | `backend/serverless.yml` |
| Bucket S3 privado y distribución CloudFront (con OAC) | Consola de AWS              | Documentado en `docs/`   |
| VPC, subred pública, security group y EC2             | Consola de AWS              | Documentado en `docs/`   |
| CloudWatch (dashboard, alarma) y SNS                  | Consola de AWS              | Documentado en `docs/`   |

Los recursos creados desde la consola no están en el repositorio como código. Su configuración y evidencias (capturas) se encuentran en el documento técnico.
