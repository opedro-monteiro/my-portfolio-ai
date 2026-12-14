Você já se perguntou o que realmente acontece dentro de um LLM quando você muda a temperatura?

A maioria de nós aprendeu a versão curta: temperatura baixa é determinística, temperatura alta é criativa. É uma regra prática útil, mas esconde o mecanismo, e é do mecanismo que você precisa quando um pipeline de extração devolve um JSON com outro formato na décima execução, ou quando um assistente de brainstorming insiste nas mesmas três ideias.

Temperatura não deixa um modelo mais imaginativo. Ela não acrescenta conhecimento nem muda o que o modelo "pensa". É um único número que reescala os scores brutos do modelo antes de eles virarem probabilidades. O que as pessoas chamam de criatividade é um efeito colateral do passo seguinte, quando um token é sorteado dessa distribuição remodelada.

Para entender por quê, vamos seguir um token desde a camada de saída do modelo até o texto que você lê. O caminho tem quatro paradas: logits, softmax, escala por temperatura e amostragem.

## 1. Logits: os scores brutos do modelo

A cada passo de geração, um LLM lê o contexto até ali e produz um número para cada token do vocabulário. Esses números são os logits. Em um transformer só de decoder, o estado oculto final na última posição é multiplicado por uma projeção de saída (muitas vezes chamada de language-modeling head). O resultado é um vetor do tamanho do vocabulário, normalmente de dezenas de milhares a algumas centenas de milhares de entradas.

Logits não são probabilidades. São números reais sem limite:

- Podem ser positivos, negativos ou zero.
- Não somam 1, nem nenhum valor específico.
- Só as diferenças entre eles importam. Somar a mesma constante a todos os logits não muda as probabilidades finais.

O que eles indicam é preferência: um logit maior significa que o modelo considera aquele token uma continuação melhor naquele contexto.

Pegue o prompt "The sky is…" ("O céu está…"). Abaixo estão cinco tokens candidatos com logits ilustrativos. Os números foram escolhidos para deixar a conta fácil de acompanhar; não são saídas de um modelo real.

| Token     | Logit |
|-----------|------:|
| blue      |   8.0 |
| beautiful |   5.0 |
| gray      |   3.0 |
| green     |   1.0 |
| computer  |  -2.0 |

"blue" (azul) é fortemente preferido, "beautiful" (lindo) e "gray" (cinza) são plausíveis, "green" (verde) é improvável, e "computer" (computador) quase não faz sentido aqui, por isso recebe um score negativo. Mas ainda não dá para dizer *quão provável* "blue" é. Para isso precisamos do softmax.

<figure>
<a href="/projects/llm-temperature/02_logits.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/02_logits.png" alt="Diagrama: o prompt &quot;The sky is…&quot; entra em uma caixa LLM, que gera cinco tokens com logits: blue +8.0, beautiful +5.0, gray +3.0, green +1.0, computer −2.0, mostrados como barras horizontais em torno de uma linha do zero." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>Um LLM atribui um score bruto, um logit, a cada token candidato para a próxima posição. Valores ilustrativos.</figcaption>
</figure>

## 2. Softmax: transformando scores em probabilidades

O softmax converte um vetor de logits em uma distribuição de probabilidade:

<div class="blog-math">
<math display="block"><mrow><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mo>=</mo><mfrac><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mrow><munder><mo movablelimits="true">Σ</mo><mi>j</mi></munder><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></mrow></mfrac></mrow></math>
</div>

Lendo parte por parte:

- <math><msub><mi>x</mi><mi>i</mi></msub></math> é o logit do token que nos interessa.
- <math><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow></math> é e (≈ 2.718) elevado a esse logit. Isso deixa todos os valores positivos, mantém a ordem e estica as diferenças: cada ponto a mais de logit multiplica o resultado por cerca de 2.7.
- <math><mrow><msub><mo>Σ</mo><mi>j</mi></msub><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></mrow></math> é a soma dessas exponenciais sobre todos os tokens candidatos. Todos os tokens compartilham esse mesmo denominador.
- Dividir por essa soma é a etapa de normalização. Cada resultado fica entre 0 e 1 e, como todos os tokens são divididos pelo mesmo total, os resultados somam exatamente 1.

A saída é uma distribuição de probabilidade: um número não negativo por token, com soma 1.

Aplicado aos nossos cinco tokens (normalizando só sobre esses cinco para manter o exemplo legível; valores arredondados):

| Token     | Logit | exp(logit) | Probabilidade |
|-----------|------:|-----------:|--------------:|
| blue      |   8.0 |   2,980.96 |        94.56% |
| beautiful |   5.0 |     148.41 |         4.71% |
| gray      |   3.0 |      20.09 |         0.64% |
| green     |   1.0 |       2.72 |         0.09% |
| computer  |  -2.0 |       0.14 |        0.004% |
| **Soma**  |       |   3,152.31 |          100% |

Dois detalhes merecem atenção.

Primeiro, uma diferença de 3 pontos nos logits ("blue" vs. "beautiful") vira uma diferença de 20× na probabilidade, porque e³ ≈ 20.1. O softmax não é um reescalonamento linear; ele amplifica diferenças. De forma mais geral, a razão entre as probabilidades de dois tokens quaisquer é <math><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>−</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></math>. Guarde isso: é a chave para entender a temperatura.

Segundo, o logit negativo de "computer" não gerou uma probabilidade negativa. Gerou uma positiva muito pequena. O softmax nunca atribui exatamente zero a nenhum token, e é por isso que um modelo pode, em princípio, gerar algo improvável.

<figure>
<a href="/projects/llm-temperature/03_softmax.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/03_softmax.png" alt="Diagrama em quatro colunas: logits, suas exponenciais (2,980.96; 148.41; 20.09; 2.72; 0.14), cada uma dividida pela soma 3,152.31, e as probabilidades resultantes 94.56%, 4.71%, 0.64%, 0.09% e 0.004%." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>O softmax aplica a exponencial a cada logit e divide pela soma compartilhada, produzindo probabilidades que somam 100%.</figcaption>
</figure>

## 3. Temperatura: remodelando a distribuição antes do softmax

A temperatura é aplicada aos logits antes do softmax:

<div class="blog-math">
<math display="block"><mrow><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mo>=</mo><mrow><mi>Softmax</mi><mrow><mo>(</mo><mrow><msub><mi>logit</mi><mi>i</mi></msub><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow><mo>=</mo><mfrac><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><mrow><msub><mi>x</mi><mi>i</mi></msub><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow><mrow><munder><mo movablelimits="true">Σ</mo><mi>j</mi></munder><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><mrow><msub><mi>x</mi><mi>j</mi></msub><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow></mrow></mfrac></mrow></math>
</div>

T é um número positivo. Cada logit é dividido por T, e então o softmax roda exatamente como antes. Nada mais muda: mesmos pesos, mesmo forward pass, mesmos logits.

Por que um passo tão pequeno importa tanto? Volte à razão entre dois tokens. Com temperatura, ela fica assim:

<div class="blog-math">
<math display="block"><mrow><mfrac><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>)</mo></mrow></mrow><mrow><mi>P</mi><mrow><mo>(</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow></mrow></mfrac><mo>=</mo><mrow><mi>exp</mi><mo>&#x2061;</mo><mrow><mo>(</mo><mrow><mrow><mo>(</mo><msub><mi>x</mi><mi>i</mi></msub><mo>−</mo><msub><mi>x</mi><mi>j</mi></msub><mo>)</mo></mrow><mo>/</mo><mi>T</mi></mrow><mo>)</mo></mrow></mrow></mrow></math>
</div>

- **T < 1:** dividir por T aumenta todas as diferenças entre logits. O softmax então exagera essas diferenças maiores, e a probabilidade se concentra nos tokens do topo.
- **T = 1:** os logits ficam intactos, e você obtém a distribuição original do modelo.
- **T > 1:** dividir por T encolhe as diferenças. As exponenciais ficam mais próximas, e a probabilidade se espalha para os tokens de posição mais baixa.

Aqui está o mesmo exemplo "The sky is…" em três temperaturas: primeiro os logits ajustados, depois as probabilidades resultantes (arredondadas; cada coluna soma ≈ 100%).

**Logits ajustados**

| Token     | logit ÷ 0.5 | logit ÷ 1.0 | logit ÷ 2.0 |
|-----------|------------:|------------:|------------:|
| blue      |        16.0 |         8.0 |         4.0 |
| beautiful |        10.0 |         5.0 |         2.5 |
| gray      |         6.0 |         3.0 |         1.5 |
| green     |         2.0 |         1.0 |         0.5 |
| computer  |        -4.0 |        -2.0 |        -1.0 |

**Probabilidades resultantes**

| Token     | P com T = 0.5 | P com T = 1.0 | P com T = 2.0 |
|-----------|--------------:|--------------:|--------------:|
| blue      |        99.75% |        94.56% |        74.51% |
| beautiful |         0.25% |         4.71% |        16.62% |
| gray      |        0.005% |         0.64% |         6.12% |
| green     |      <0.001% |         0.09% |         2.25% |
| computer  |      <0.001% |        0.004% |         0.50% |
| **Soma**  |       ≈ 100% |        ≈ 100% |        ≈ 100% |

Observe a diferença entre "blue" e "beautiful": cerca de 403× com T = 0.5, 20× com T = 1.0 e só 4.5× com T = 2.0. Mesmo modelo, mesmos logits, três distribuições muito diferentes.

Dois limites ajudam a construir a intuição. Quando T se aproxima de 0, a distribuição colapsa no maior logit, e amostrar passa a ser equivalente a sempre pegar o token do topo. Dividir por zero é indefinido, então APIs e bibliotecas tratam T = 0 como caso especial: greedy decoding. Quando T cresce muito, todo logit escalado tende a zero e a distribuição tende à uniforme, então as preferências do modelo deixam de importar.

As faixas válidas variam por provedor. A Chat Completions API da OpenAI, por exemplo, aceita de 0 a 2 com padrão 1, enquanto o Hugging Face Transformers usa 1.0 quando a generation config do modelo não define um valor.

<figure>
<a href="/projects/llm-temperature/04_temperature.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/04_temperature.png" alt="Três gráficos de barras com eixos idênticos de 0 a 100%. Com T = 0.5, blue fica com 99.75%. Com T = 1.0, blue fica com 94.56%. Com T = 2.0, blue cai para 74.51% e beautiful sobe para 16.62%." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>Os mesmos logits com T = 0.5, 1.0 e 2.0. Temperatura menor concentra a probabilidade; temperatura maior a espalha.</figcaption>
</figure>

## 4. Por que a temperatura afeta a aleatoriedade: distribuição vs. seleção

Uma distribuição de probabilidade ainda não é texto. Algo ainda precisa escolher um token, e essa etapa se chama decoding. A temperatura molda a distribuição; a estratégia de decoding a transforma em uma escolha. Confundir essas duas etapas causa a maior parte da confusão sobre temperatura.

Considere uma distribuição mais simples, ilustrativa:

- Token A: 70%
- Token B: 20%
- Token C: 10%

**Greedy decoding** pega o argmax: sempre seleciona o Token A. Rode mil vezes e você terá o Token A mil vezes, desde que os logits saiam idênticos em cada execução. Greedy decoding é determinístico por construção.

**Amostragem** trata a distribuição como um dado viciado. Imagine o intervalo de 0 a 1 dividido em segmentos: [0, 0.70) para A, [0.70, 0.90) para B e [0.90, 1.0) para C. Sorteie um número aleatório uniforme u. Se u = 0.82, o modelo emite o Token B, mesmo que A fosse a opção mais provável. Em 1,000 sorteios você veria cerca de 700 A, 200 B e 100 C.

É por isso que um modelo com amostragem não necessariamente escolhe o token de maior probabilidade, e o efeito se acumula. Se o token do topo tivesse 70% de probabilidade em cada um de 50 passos, a chance de pegar o token do topo todas as vezes seria 0.7⁵⁰, cerca de 2 em 100 milhões. Duas respostas amostradas divergem cedo e continuam divergindo, porque cada token seguinte é condicionado aos anteriores.

A temperatura importa aqui porque define a largura desses segmentos. Com T = 0.5 no exemplo do céu, "blue" cobre 99.75% do intervalo, então a amostragem se comporta quase como greedy decoding. Com T = 2.0, "blue" cobre cerca de 75% e os outros tokens dividem o resto, então execuções repetidas produzem textos visivelmente diferentes.

Uma consequência passa despercebida com facilidade: dividir todos os logits pelo mesmo T positivo preserva a ordem entre eles. O maior logit continua sendo o maior. Então, com greedy decoding, mudar a temperatura de 0.3 para 1.5 não muda o token selecionado, desde que os logits em si continuem os mesmos. A temperatura só importa quando você amostra. O Hugging Face Transformers reflete isso: usa greedy decoding a menos que `do_sample=True`.

Na prática, a amostragem costuma ser combinada com truncamento. **Top-k** mantém só os k tokens mais prováveis, e **top-p** (nucleus sampling) mantém o menor conjunto cujas probabilidades somam pelo menos p. Ambos cortam a cauda longa de tokens improváveis antes do sorteio.

<figure>
<a href="/projects/llm-temperature/05_greedy_vs_sampling.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/05_greedy_vs_sampling.png" alt="Diagrama de fluxo: uma distribuição com Token A 70%, B 20% e C 10% alimenta uma escolha de decoding. O ramo greedy sempre escolhe A. O ramo de amostragem mostra uma barra de 0 a 1 dividida em segmentos A, B e C, com um sorteio em 0.82 que seleciona B." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>Greedy decoding sempre pega o token do topo; a amostragem sorteia a partir da distribuição, então tokens de menor probabilidade às vezes são escolhidos.</figcaption>
</figure>

## 5. Usando temperatura em aplicações reais

Quando você enxerga a temperatura como um parâmetro que molda a distribuição, escolher um valor vira uma decisão de engenharia, não uma questão de humor. A pergunta é quanta variação sua tarefa tolera e se a variação tem algum valor. Estes são pontos de partida ilustrativos, não recomendações universais:

| Caso de uso                     | T inicial sugerido | Motivo                       |
|---------------------------------|-------------------:|------------------------------|
| Extração de dados estruturados  |            0.1–0.2 | Saídas mais consistentes     |
| Classificação de texto          |              0–0.2 | Menos variação na saída      |
| Geração de código               |            0.2–0.5 | Respostas mais conservadoras |
| Atendimento ao cliente          |            0.3–0.7 | Respostas equilibradas       |
| Brainstorming                   |            0.8–1.2 | Ideias mais diversas         |
| Escrita criativa                |            0.8–1.5 | Mais variação                |

O valor certo depende de mais coisas além do nome da tarefa:

- **O modelo.** Dois modelos podem produzir distribuições com formatos bem diferentes para o mesmo prompt, então o mesmo T pode parecer conservador em um e solto em outro. O pós-treinamento também muda o quão concentradas são as distribuições de um modelo.
- **O resto da configuração de amostragem.** A temperatura interage com top-k, top-p e penalidades de repetição. A referência da API da OpenAI, por exemplo, recomenda ajustar temperature ou top_p, mas não os dois.
- **O provedor.** Alguns modelos hospedados restringem ou fixam parâmetros de amostragem, então consulte a documentação do modelo exato que você usa.
- **A tolerância da tarefa a erros.** Se as saídas são validadas (um JSON schema, testes unitários, um classificador), você pode se permitir mais variação, porque dá para tentar de novo. Se uma pessoa lê uma única resposta, consistência costuma importar mais.

A abordagem confiável é empírica: monte um pequeno conjunto de avaliação, rode cada temperatura candidata várias vezes por entrada e meça qualidade e variância. Temperatura é um hiperparâmetro, então ajuste como um.

## 6. Cinco equívocos para aposentar

1. **"Temperatura controla criatividade."** Ela controla o quão concentrada é a distribuição de probabilidade. Valores maiores tornam tokens de posição mais baixa mais prováveis de serem amostrados, o que pode parecer criatividade e pode, com a mesma facilidade, parecer erro. O modelo não ganha ideias novas; ele só fica menos comprometido com sua primeira opção.
2. **"Temperatura 0 garante respostas corretas."** Greedy decoding devolve o token mais provável do modelo em cada passo, não o correto. Se o modelo está confiantemente errado, T = 0 o deixa consistentemente errado. Nem a consistência é totalmente garantida: o Thinking Machines Lab mostrou que servidores de inferência podem devolver completions diferentes para o mesmo prompt com temperatura 0, porque os resultados numéricos mudam com o tamanho do batch e a carga do servidor.
3. **"Logits são probabilidades."** Logits são scores não normalizados. Podem ser negativos, não somam 1 e só viram probabilidades depois do softmax.
4. **"Temperatura mais alta sempre produz respostas melhores."** Produz respostas mais variadas. Para tarefas factuais, estruturadas ou sensíveis à segurança, mais variedade geralmente significa mais formas de errar, e valores muito altos empurram probabilidade para tokens que o próprio modelo avalia mal, o que prejudica a coerência.
5. **"O softmax seleciona o próximo token."** O softmax só produz a distribuição. A seleção acontece depois, via greedy decoding, amostragem ou uma variante como top-k ou top-p.

## 7. O pipeline de geração completo

Juntando tudo, um passo de geração fica assim:

```
USER PROMPT
   ↓
LLM / TRANSFORMER
   ↓
LOGITS
   ↓
TEMPERATURE SCALING (logits / T)
   ↓
SOFTMAX
   ↓
PROBABILITY DISTRIBUTION
   ↓
SAMPLING / DECODING
   ↓
NEXT TOKEN
   ↓
REPEAT
```

1. O prompt é tokenizado e passa pelo transformer.
2. O modelo produz um logit por token do vocabulário.
3. Cada logit é dividido pela temperatura T.
4. O softmax converte os logits escalados em uma distribuição de probabilidade.
5. Uma estratégia de decoding escolhe um token: greedy, amostragem simples ou amostragem restrita por top-k ou top-p.
6. O token escolhido é anexado ao contexto.
7. O loop se repete até o modelo emitir um token de parada ou atingir um limite de tamanho.

A temperatura atua em exatamente um passo desse loop. Ela nunca muda os pesos do modelo nem o que ele sabe; muda o quão nitidamente as preferências do modelo se expressam no momento da seleção.

<figure>
<a href="/projects/llm-temperature/06_pipeline.png" target="_blank" rel="noopener"><img src="/projects/llm-temperature/06_pipeline.png" alt="Loop de oito etapas: prompt do usuário, LLM, logits, temperatura, softmax, probabilidades, amostragem ou decoding, próximo token, com uma seta tracejada de volta ao início com o rótulo &quot;repeat until stop token or max length&quot;." width="1920" height="1080" loading="lazy" decoding="async"></a>
<figcaption>Um passo de geração, repetido: a temperatura atua nos logits antes do softmax; o decoding faz a escolha de fato.</figcaption>
</figure>

## Considerações finais

Temperatura costuma ser descrita como um botão de personalidade. É mais preciso, e mais útil, tratá-la como um fator de escala sobre os logits, cujo efeito só aparece quando você amostra.

Essa distinção muda decisões de engenharia. Quando um agente produz tool calls inconsistentes, você pode perguntar se a causa é a configuração de amostragem ou incerteza genuína do modelo: tokens concorrentes com logits muito próximos, algo que nenhuma temperatura resolve. Quando um pipeline de RAG se afasta das fontes, baixar a temperatura pode reduzir a variância, mas não corrige a recuperação nem o grounding. Quando alguém pede "saída determinística", você consegue explicar o que T = 0 garante, o que não garante e o que mais faz parte de uma configuração de produção: restrições de saída estruturada, validação, retries e seeds fixas quando o provedor oferece suporte.

A matemática cabe em uma linha. Conhecê-la é o que permite raciocinar sobre o comportamento do modelo em vez de adivinhar.

## Referências e leitura complementar

1. Hugging Face, [*Generation strategies*](https://huggingface.co/docs/transformers/generation_strategies), documentação do Transformers: greedy search e amostragem multinomial com `do_sample`.
2. Hugging Face, [*Generation* (GenerationConfig reference)](https://huggingface.co/docs/transformers/main_classes/text_generation): temperature, do_sample, top_k e top_p, com seus valores padrão.
3. Patrick von Platen, [*How to generate text: using different decoding methods for language generation with Transformers*](https://huggingface.co/blog/how-to-generate), blog do Hugging Face (2020): greedy search, amostragem, temperatura, top-k, top-p.
4. Dan Jurafsky e James H. Martin, [*Speech and Language Processing*, 3rd ed. draft, Chapter 7 "Transformers and Pretraining"](https://web.stanford.edu/~jurafsky/slp3/7.pdf), §7.6 Decoding: greedy decoding, amostragem aleatória, amostragem com temperatura, top-k e top-p.
5. Ian Goodfellow, Yoshua Bengio e Aaron Courville, [*Deep Learning*](https://www.deeplearningbook.org/contents/mlp.html) (MIT Press, 2016), §6.2.2.3 "Softmax Units for Multinoulli Output Distributions".
6. OpenAI, [*API reference: Create chat completion*](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create): temperature de 0 a 2, padrão 1; ajuste temperature ou top_p, não os dois.
7. Geoffrey Hinton, Oriol Vinyals e Jeff Dean, [*Distilling the Knowledge in a Neural Network*](https://arxiv.org/abs/1503.02531) (2015): softmax com temperatura, em que um T maior gera uma distribuição mais suave.
8. Ari Holtzman, Jan Buys, Li Du, Maxwell Forbes e Yejin Choi, [*The Curious Case of Neural Text Degeneration*](https://arxiv.org/abs/1904.09751) (2019): a estratégia de decoding afeta fortemente a qualidade da saída; introduz o nucleus sampling (top-p).
9. Horace He e Thinking Machines Lab, [*Defeating Nondeterminism in LLM Inference*](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) (2025): por que temperatura 0 não é determinística na prática.
