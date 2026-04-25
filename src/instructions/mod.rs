// 1. Declarar los archivos como módulos
pub mod create;
pub mod update;
pub mod delete;
pub mod read;

// 2. Exportar su contenido para que sea accesible desde lib.rs
pub use create::*;
pub use update::*;
pub use delete::*;
pub use read::*;