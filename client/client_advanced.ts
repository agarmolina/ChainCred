// Client
console.log("My address:", pg.wallet.publicKey.toString());
const balance = await pg.connection.getBalance(pg.wallet.publicKey);
console.log(`My balance: ${balance / web3.LAMPORTS_PER_SOL} SOL`);

// En Playground, 'pg' y 'web3' están disponibles globalmente.

// --- CONFIGURACIÓN DE ACCIÓN ---
// "CREAR": Genera 10 endorsements aleatorios
// "CONSULTAR": Muestra el reporte estadístico
const ACCION_A_EJECUTAR: "CREAR" | "CONSULTAR" = "CONSULTAR"; 

async function main() {
  const miWallet = pg.wallet.publicKey;
  console.log(`🔑 Wallet activa: ${miWallet.toBase58()}`);
  console.log(`------------------------------------------`);

  if (ACCION_A_EJECUTAR === "CREAR") {
    await ejecutarScriptCreacion();
  } else {
    await ejecutarScriptConsulta();
  }
}

// ==========================================
// LÓGICA DE CREACIÓN (Con logs detallados)
// ==========================================
async function ejecutarScriptCreacion() {
  console.log("🚀 INICIANDO GENERADOR DE ECOSISTEMA CHAINCRED...");
  const miWallet = pg.wallet.publicKey;
  
  // 1. Crear identidades temporales
  const otrosUsuarios = Array.from({ length: 4 }, () => web3.Keypair.generate());
  
  console.log("\n👥 Identidades generadas para esta sesión:");
  otrosUsuarios.forEach((u, i) => console.log(`   User ${i+1}: ${u.publicKey.toBase58().slice(0,8)}...`));

  // 2. Fondeo inicial
  console.log("\n💸 Transfiriendo SOL inicial a cuentas aleatorias...");
  for (const usuario of otrosUsuarios) {
    const tx = new web3.Transaction().add(
      web3.SystemProgram.transfer({
        fromPubkey: miWallet,
        toPubkey: usuario.publicKey,
        lamports: 0.04 * web3.LAMPORTS_PER_SOL,
      })
    );
    await web3.sendAndConfirmTransaction(pg.connection, tx, [pg.wallet.keypair]);
    console.log(`   ✅ 0.04 SOL enviados a ${usuario.publicKey.toBase58().slice(0,6)}...`);
  }

  // 3. Generación de Endorsements
  console.log("\n✍️ Generando 10 Endorsements aleatorios...");

  // A. Tú recomiendas a los 4 (4 txs) + 1 extra para llegar a 5
  for (let i = 0; i < 5; i++) {
    const receptor = otrosUsuarios[i % 4].publicKey;
    const res = await crearEndorsement(pg.wallet, receptor, 5, `Recomendación oficial #${i+1}`);
    if (res) console.log(`   [Tú] -> Recomendaste a ${receptor.toBase58().slice(0,6)}... (TX: ${res.slice(0,8)}...)`);
  }

  // B. Los demás te recomiendan a ti (4 txs)
  for (let i = 0; i < 4; i++) {
    const autor = otrosUsuarios[i];
    const res = await crearEndorsement(autor, miWallet, 5, "¡Excelente desarrollador!");
    if (res) console.log(`   [${autor.publicKey.toBase58().slice(0,6)}...] -> Te recomendó a TI (TX: ${res.slice(0,8)}...)`);
  }

  // C. Uno entre ellos (1 tx) para completar 10
  const resExtra = await crearEndorsement(otrosUsuarios[0], otrosUsuarios[1].publicKey, 5, "Trabajo en equipo impecable");
  if (resExtra) console.log(`   [${otrosUsuarios[0].publicKey.toBase58().slice(0,6)}...] -> Recomendó a colega (TX: ${resExtra.slice(0,8)}...)`);

  console.log("\n✅ Ecosistema generado con éxito. Cambia a 'CONSULTAR' para ver los resultados.");
}

// ==========================================
// LÓGICA DE CONSULTA (Reporte estadístico)
// ==========================================
async function ejecutarScriptConsulta() {
  const program = pg.program as any;
  const miWallet = pg.wallet.publicKey;

  console.log("📊 RECUPERANDO DATOS DE LA BLOCKCHAIN...");
  const todosLosDatos = await program.account.endorsement.all();

  const recibidosYo = todosLosDatos.filter(e => e.account.target.toBase58() === miWallet.toBase58());
  const enviadosYo = todosLosDatos.filter(e => e.account.author.toBase58() === miWallet.toBase58());

  const promedio = (lista) => 
    lista.length > 0 ? (lista.reduce((s, e) => s + e.account.rating, 0) / lista.length).toFixed(2) : "0.00";

  console.log("\n==========================================");
  console.log("      📈 REPORTE DE REPUTACIÓN WEB3      ");
  console.log("==========================================");
  console.log(`Total Global: ${todosLosDatos.length} | Recibidos: ${recibidosYo.length} | Enviados: ${enviadosYo.length}`);
  console.log(`⭐ Rating Promedio Recibido: ${promedio(recibidosYo)}`);
  console.log(`------------------------------------------`);
  console.log(`ÚLTIMOS COMENTARIOS PARA TI:`);
  recibidosYo.reverse().slice(0, 5).forEach((e, i) => {
    console.log(`${i+1}. "${e.account.comment}" - De: ${e.account.author.toBase58().slice(0,6)}...`);
  });
  console.log("==========================================\n");
}

// --- FUNCIÓN AUXILIAR (Gestión de PDAs y Firmas) ---
async function crearEndorsement(autor: any, target: web3.PublicKey, rating: number, comment: string): Promise<string | null> {
  const program = pg.program as any;
  const [pda] = web3.PublicKey.findProgramAddressSync(
    [Buffer.from("endorsement"), autor.publicKey.toBuffer(), target.toBuffer()],
    program.programId
  );

  const exists = await pg.connection.getAccountInfo(pda);
  if (exists) return null;

  const signers = (autor.publicKey.equals(pg.wallet.publicKey)) ? [] : [autor];
  
  return await program.methods
    .createEndorsement(target, rating, comment)
    .accounts({
      author: autor.publicKey,
      endorsement: pda,
      systemProgram: web3.SystemProgram.programId,
    })
    .signers(signers)
    .rpc();
}

main();
