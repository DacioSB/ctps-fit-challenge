---                                                                                                                                                            
title: Arquitetura do Domínio                                                                                                                                  
sidebar_position: 2                                                                                                                                            
---                                                                                                                                                            
                                                                                                                                                               
# Arquitetura do Domínio                                                                                                                                       
                                                                                                                                                               
O CTPS Fitness Challenge existe para responder a uma pergunta: **o que aconteceu com a minha prática física, e o que isso significa?** Esta página descreve    
como o domínio responde a essa pergunta — os conceitos, como se relacionam e onde cada regra mora. Ela não descreve o código: descreve o modelo que o código   
precisa respeitar.                                                                                                                                             
                                                                                                                                                               
O vocabulário usado aqui é o do glossário oficial. Os termos aparecem em **negrito** na primeira menção.                                                       
                                                                                                                                                               
## A unidade fundamental: Atividade                                                                                                                            
                                                                                                                                                               
Tudo começa na **Atividade**: o registro individual de uma prática física. Ela carrega quatro informações que o domínio usa para raciocinar:                   
                                                                                                                                                               
| Informação | O que diz |                                                                                                                                     
|---|---|                                                                                                                                                      
| **Modalidade** | Que tipo de prática foi (ou será) realizada. |                                                                                              
| **Gasto calórico estimado** | Quanto a prática custou em energia — uma estimativa, não uma medição. |                                                        
| **Data** | Quando aconteceu, ancorada em uma data de referência em que `D-0` é "hoje". |                                                                     
| **Status da Atividade** | Em que ponto do seu ciclo de vida a prática está. |                                                                                
                                                                                                                                                               
Nada além disso é necessário para o domínio funcionar. Tudo o que os indicadores fazem é **derivar** dessas quatro informações.                                
                                                                                                                                                               
## Status da Atividade: passado e futuro no mesmo registro                                                                                                     
                                                                                                                                                               
O **Status da Atividade** é o campo que dá profundidade ao modelo. Uma Atividade pode estar em três situações:                                                 
                                                                                                                                                               
- `concluida` — a prática foi realizada.                                                                                                                       
- `planejada` — a prática está agendada, mas ainda não aconteceu.                                                                                              
- `recuperacao` — uma sessão regenerativa leve, já realizada.                                                                                                  
                                                                                                                                                               
A distinção central é entre o que **já aconteceu** e o que **ainda vai acontecer**. É por isso que o status existe: sem ele, uma lista de Atividades seria     
plana, e o domínio não teria como separar histórico de intenção. Quais subconjuntos de status cada indicador considera é matéria das regras de negócio — não   
desta página.                                                                                                                                                  
                                                                                                                                                               
## Os dois indicadores                                                                                                                                         
                                                                                                                                                               
Sobre a mesma base de Atividades, o domínio constrói dois indicadores que respondem a perguntas diferentes.                                                    
                                                                                                                                                               
### Totalizador Diário de Calorias                                                                                                                             
                                                                                                                                                               
O **Totalizador Diário de Calorias** consolida o gasto calórico de **um dia** a partir das Atividades elegíveis. Ele é um retrato: olha para uma data e devolve
um número.                                                                                                                                                     
                                                                                                                                                               
A palavra que carrega a regra é *elegíveis*. O que torna uma Atividade elegível é definido nas regras de negócio, não na interface.                            
                                                                                                                                                               
### Sequência Protegida                                                                                                                                        
                                                                                                                                                               
A **Sequência Protegida** acompanha a consistência ao longo do tempo: contabiliza **dias consecutivos qualificados** e permite que a sequência sobreviva a uma 
quebra por meio do **Dia de Escudo**, um benefício semanal.                                                                                                    
                                                                                                                                                               
Ela é uma trajetória, não um retrato. Onde o Totalizador pergunta "quanto foi hoje?", a Sequência pergunta "há quanto tempo eu venho mantendo isso?".          
                                                                                                                                                               
## Como os dois se encaixam                                                                                                                                    
                                                                                                                                                               
Os dois indicadores compartilham a mesma matéria-prima e divergem no eixo do tempo:                                                                            
                                                                                                                                                               
| | Totalizador Diário de Calorias | Sequência Protegida |                                                                                                     
|---|---|---|                                                                                                                                                  
| **Eixo** | Um dia | Uma série de dias |                                                                                                                      
| **Pergunta** | Quanto gastei hoje? | Venho mantendo consistência? |                                                                                          
| **Unidade de saída** | Calorias | Dias consecutivos |                                                                                                        
| **Proteção** | — | Dia de Escudo |                                                                                                                           
                                                                                                                                                               
Um dia pode alimentar os dois ao mesmo tempo, e é justamente por isso que eles precisam ser pensados separadamente: um responde sobre **intensidade**, o outro 
sobre **regularidade**.                                                                                                                                        
                                                                                                                                                               
## Perguntas que o domínio responde                                                                                                                            
                                                                                                                                                               
Vale ler o modelo pelas perguntas que ele habilita:                                                                                                            
                                                                                                                                                               
- *"Quanto eu gastei hoje?"* → Totalizador Diário de Calorias.                                                                                                 
- *"Eu venho sendo consistente?"* → Sequência Protegida.                                                                                                       
- *"Uma falha vai quebrar minha sequência?"* → Dia de Escudo.                                                                                                  
- *"O que está feito e o que está só planejado?"* → Status da Atividade.                                                                                       
                                                                                                                                                               
Se uma mudança futura não servir a nenhuma dessas perguntas, provavelmente está fora do domínio.                                                               
                                                                                                                                                               
## Onde as regras moram                                                                                                                                        
                                                                                                                                                               
Esta página descreve **estrutura**: quais conceitos existem e como se relacionam. Ela deliberadamente não descreve **critérios**: quanto é elegível, o que     
qualifica um dia, quantas proteções existem por janela.                                                                                                        
                                                                                                                                                               
Esses critérios vivem nas páginas de Regras de Negócio, uma para cada indicador, e no glossário oficial. A separação é intencional: a estrutura muda devagar,  
os critérios mudam por decisão de produto — e quem implementa precisa saber qual dos dois está lendo.                                                          
                                                                                                                                                               
## O que este modelo não cobre                                                                                                                                 
                                                                                                                                                               
O domínio é deliberadamente pequeno. Ele não trata de múltiplos usuários, autenticação, sincronização entre dispositivos nem de janelas de histórico além da   
série recente. Essas ausências são escolhas, não lacunas: mantê-las fora é o que permite que o modelo caiba na cabeça de quem o lê.