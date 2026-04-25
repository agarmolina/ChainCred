// Client
console.log("My address:", pg.wallet.publicKey.toString());
const balance = await pg.connection.getBalance(pg.wallet.publicKey);
console.log(`My balance: ${balance / web3.LAMPORTS_PER_SOL} SOL`);

// En Playground, 'pg' y 'web3' están disponibles globalmente.

async function main() {
  console.log("🚀 Iniciando búsqueda de endorsements...");

  // 1. Definir la wallet que queremos consultar (el Target)
  // Puedes usar tu propia wallet o una generada para pruebas
  const targetWallet = pg.wallet.publicKey; 
  console.log("Target Wallet:", targetWallet.toBase58());

  try {
    // 2. Ejecutar la consulta con filtros (getProgramAccounts)
    // Offset 40 = 8 (discriminador) + 32 (pubkey del autor)
    const endorsements = await pg.program.account.endorsement.all([
      {
        memcmp: {
          offset: 40, 
          bytes: targetWallet.toBase58(),
        },
      },
    ]);

    // 3. Mostrar resultados
    console.log(`\n✅ Se encontraron ${endorsements.length} endorsements para este usuario:`);
    
    if (endorsements.length === 0) {
      console.log("No hay datos que mostrar. ¡Asegúrate de haber corrido los tests primero!");
    }

    endorsements.forEach((record, index) => {
      const data = record.account;
      console.log(`--- Endorsement #${index + 1} ---`);
      console.log(`Autor:  ${data.author.toBase58()}`);
      console.log(`Rating: ${"⭐".repeat(data.rating)} (${data.rating}/5)`);
      console.log(`Comentario: "${data.comment}"`);
      console.log(`PDA: ${record.publicKey.toBase58()}`);
      console.log("------------------------------");
    });

  } catch (error) {
    console.error("❌ Error al leer los datos:", error);
  }
}

main();