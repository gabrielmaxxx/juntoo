# Tarefas atuais

- Concluído: revisar o pedido de exclusão LGPD e remover logs com IDs de usuário e simulação de notificação por e-mail.
- Concluído: registrar os prazos e marcos de retenção fornecidos pelo titular em 22/12/2026; retenção fiscal adiada até ativação do marketplace.
- Concluído: usuário aceitou SQL atômico e etapas retomáveis, com falhas registradas e sem conclusão em falha.
- Pendente: implementar delete_user_data, deletion_audit, limpeza recursiva, retenção mínima nos prazos definidos, legal_hold, data de revogação de penalidades e texto dos dois diálogos.
- Pendente: testar exclusão completa e falhas com conta descartável; depende do novo fluxo e acesso administrativo ao Supabase externo.

- Concluído: aplicar as duas restrições de leitura e testar perfis e avaliações anônimos.
- Concluído: validar a leitura de avaliações com papel autenticado e identidade de participante no banco.
- Concluído: restaurar a abertura anônima do link de evento público.
- Concluído: restaurar e testar a imagem social do perfil público (PNG, HTTP 200).
- Pendente: teste autenticado na interface depende de sessão de uma conta do Supabase externo.
- Pendente: teste com avaliações de evento privado depende de dados desse cenário, inexistentes atualmente.
- Encerrado: manter a rota antiga /user/:id como está, conforme decisão do usuário.
- Concluído: criar profile_private, migrar 11 perfis com validação e remover os três campos sensíveis de profiles.
- Concluído: adaptar bloqueio, suspensão por idade, cadastro e logs de moderação no banco, com testes transacionais.
- Concluído: atualizar leituras/escritas do aplicativo, exportações e exclusão de profile_private; função de exclusão publicada e token inválido rejeitado com 401.
- Concluído: 18 testes passaram e a compilação foi validada; cadastro anônimo conferido no navegador.
- Concluído: testes transacionais de isolamento entre usuários, privilégios de colunas, suspensão aos 17 anos, bloqueio de criação de evento, logs sem nascimento e acesso de staff passaram, sem manter alterações nos dados reais.
- Pendente: edição autenticada, novo cadastro real e exclusão completa pela interface dependem de uma sessão do Supabase externo; não foram executados.
- Concluído: categorias graves definidas pelo usuário; golpes correspondem a fraude.
- Concluído: tabela de comprovantes, cálculo de prazos, legal_hold e revoked_at aplicados com testes transacionais.
- Em andamento: exclusão retomável, preservação temporária de evidências, descarte por prazo e comunicação dos dois diálogos.
