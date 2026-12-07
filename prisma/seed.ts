import { PrismaClient, RolUsuario, Estatus } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordEncriptada = hashSync("123456*", 10); // <-- Cambia esta clave antes de correrlo

  const superAdmin = await prisma.usuario.upsert({
    where: { usuario: "superadmin" },
    update: {},
    create: {
      nombre: "Angel",
      apellido: "Ferrer",
      usuario: "superadmin",
      correo: "admin@sistema.com",
      password: passwordEncriptada,
      rol: RolUsuario.SUPERADMIN,
      estatus: Estatus.ACTIVO,
      permisos: ["*"],
    },
  });

  console.log("Usuario SUPERADMIN creado con éxito:", {
    id: superAdmin.id,
    usuario: superAdmin.usuario,
    rol: superAdmin.rol,
  });
}

main()
  .catch((e) => {
    console.error("Error al crear el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
