// No imports needed: web3, anchor, pg and more are globally available

describe("ChainCred CRUD Test", () => {
  // Generamos una wallet de prueba para que sea el "Target" (quien recibe la recomendación)
  const targetWallet = web3.Keypair.generate();
  
  // Derivamos la dirección de la PDA para el endorsement
  // Semillas: "endorsement" + tu wallet + wallet del receptor
  const [endorsementPda] = web3.PublicKey.findProgramAddressSync(
    [
      Buffer.from("endorsement"),
      pg.wallet.publicKey.toBuffer(),
      targetWallet.publicKey.toBuffer(),
    ],
    pg.program.programId
  );

  it("1. Crear Endorsement", async () => {
    const rating = 5;
    const comment = "Excelente desarrollador, muy proactivo.";

    const txHash = await pg.program.methods
      .createEndorsement(targetWallet.publicKey, rating, comment)
      .accounts({
        author: pg.wallet.publicKey,
        endorsement: endorsementPda,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc();

    console.log("Transacción de creación:", txHash);

    // Fetch de la cuenta para verificar
    const account = await pg.program.account.endorsement.fetch(endorsementPda);
    
    assert.equal(account.rating, rating);
    assert.equal(account.comment, comment);
    assert.equal(account.author.toBase58(), pg.wallet.publicKey.toBase58());
    
    console.log("✅ Endorsement creado con éxito");
  });

  it("2. Actualizar Endorsement", async () => {
    const newRating = 4;
    const newComment = "Editado: Muy profesional en Solana.";

    const txHash = await pg.program.methods
      .updateEndorsement(newRating, newComment)
      .accounts({
        author: pg.wallet.publicKey,
        endorsement: endorsementPda,
      })
      .rpc();

    const account = await pg.program.account.endorsement.fetch(endorsementPda);
    
    assert.equal(account.rating, newRating);
    assert.equal(account.comment, newComment);
    
    console.log("✅ Endorsement actualizado correctamente");
  });

  it("3. Leer Endorsement específico y filtrar todos", async () => {
    // 1. Lectura directa de la PDA que acabamos de crear
    const account = await pg.program.account.endorsement.fetch(endorsementPda);
    
    console.log("Datos recuperados de la cuenta:");
    console.log(`- Comentario: ${account.comment}`);
    console.log(`- Rating: ${account.rating}/5`);
    
    assert.ok(account.comment.length > 0);

    // 2. Búsqueda por filtro (Simulando un buscador de perfiles)
    // Queremos encontrar todas las cuentas donde el 'target' sea nuestra targetWallet
    const allEndorsements = await pg.program.account.endorsement.all([
        // Buscar todas las cuentas de este programa que tengan esta llave pública en esta posición específica
        {
            memcmp: {
            offset: 8 + 32, // Discriminador (8) + Autor Pubkey (32)
            bytes: targetWallet.publicKey.toBase58(),
            },
        },
    ]);

    console.log(`Se encontraron ${allEndorsements.length} recomendaciones para esta wallet.`);
    
    // Verificamos que la que acabamos de crear esté en la lista
    assert.equal(allEndorsements.length, 1);
    assert.equal(allEndorsements[0].account.target.toBase58(), targetWallet.publicKey.toBase58());
    
    console.log("✅ Lectura y filtrado exitosos");
  });

  it("4. Borrar Endorsement y cerrar cuenta", async () => {
    // Obtenemos el balance antes de borrar
    const balanceAntes = await pg.connection.getBalance(pg.wallet.publicKey);

    const txHash = await pg.program.methods
      .deleteEndorsement()
      .accounts({
        author: pg.wallet.publicKey,
        endorsement: endorsementPda,
      })
      .rpc();

    // Intentar obtener la cuenta debería fallar porque ya no existe
    try {
      await pg.program.account.endorsement.fetch(endorsementPda);
      assert.fail("La cuenta debería haber sido cerrada.");
    } catch (e) {
      assert.ok(e.message.includes("Account does not exist"));
    }

    const balanceDespues = await pg.connection.getBalance(pg.wallet.publicKey);
    
    // Verificamos que el balance subió (o al menos no bajó drásticamente) al recuperar la renta
    // Nota: El balance final suele ser un poco más que el inicial porque recuperas ~0.001-0.003 SOL de renta
    assert.ok(balanceDespues > balanceAntes - 5000000); // Consideramos un margen por el gas
    
    console.log("✅ Cuenta cerrada y SOL de renta recuperado");
  });
});