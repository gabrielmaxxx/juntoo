# Tarefas atuais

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