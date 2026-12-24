// Lộ trình Global Success: 10 Unit + 4 Review
window.SEED_COLLECTIONS = [
  ['u1',1,1,'Unit 1: Family Life','Cuộc sống gia đình','unit','Hiện tại đơn & Hiện tại tiếp diễn'],
  ['u2',1,2,'Unit 2: Humans and the Environment','Con người & Môi trường','unit','Will / Be going to; Câu bị động'],
  ['u3',1,3,'Unit 3: Music','Âm nhạc','unit','Câu ghép (and, or, but, so); To-infinitive & Bare infinitive'],
  ['r1',1,4,'Review 1: Units 1–3 & Giữa kỳ 1','Ôn tập Units 1–3','review','Tổng hợp Units 1–3',['u1','u2','u3']],
  ['u4',1,5,'Unit 4: For a Better Community','Vì một cộng đồng tốt đẹp hơn','unit','Quá khứ đơn & Quá khứ tiếp diễn (when / while)'],
  ['u5',1,6,'Unit 5: Inventions','Các phát minh','unit','Hiện tại hoàn thành; Gerunds & To-infinitives'],
  ['r2',1,7,'Review 2: Units 4–5 & Cuối kỳ 1','Ôn tập cuối kỳ 1','review','Tổng hợp Units 1–5',['u1','u2','u3','u4','u5']],
  ['u6',2,8,'Unit 6: Gender Equality','Bình đẳng giới','unit','Câu bị động với động từ khuyết thiếu'],
  ['u7',2,9,'Unit 7: Viet Nam and International Organisations','Việt Nam và các tổ chức quốc tế','unit','So sánh hơn & So sánh nhất'],
  ['u8',2,10,'Unit 8: New Ways to Learn','Cách học mới','unit','Mệnh đề quan hệ (who, that, which, whose)'],
  ['r3',2,11,'Review 3: Units 6–8 & Giữa kỳ 2','Ôn tập Units 6–8','review','Tổng hợp Units 6–8',['u6','u7','u8']],
  ['u9',2,12,'Unit 9: Protecting the Environment','Bảo vệ môi trường','unit','Câu tường thuật (Reported Speech)'],
  ['u10',2,13,'Unit 10: Ecotourism','Du lịch sinh thái','unit','Câu điều kiện loại 1 & loại 2'],
  ['r4',2,14,'Review 4: Units 9–10 & Cuối kỳ 2','Ôn tập cuối kỳ 2','review','Tổng hợp toàn bộ lớp 10',['u6','u7','u8','u9','u10']],
].map(([id,semester,order_index,title,topic,type,grammar_focus,covers=[]])=>({id,semester,order_index,title,topic,type,grammar_focus,covers}));

// Câu có ___ | đáp án đúng / sai / sai | giải thích ngắn
window.SEED_GRAMMAR = {
u1:`My mother ___ dinner every evening.|cooks/is cooking/cook|"every evening" là thói quen → hiện tại đơn, chủ ngữ số ít thêm -s.
Be quiet! The baby ___.|is sleeping/sleeps/sleep|"Be quiet!" báo việc đang xảy ra → am/is/are + V-ing.
My parents usually ___ the housework together.|do/does/are doing|"usually" → hiện tại đơn; "my parents" số nhiều nên dùng do.
Look! Dad ___ the washing-up.|is doing/does/do|"Look!" → hiện tại tiếp diễn: is + doing.
He ___ the rubbish out on Mondays.|doesn't put/isn't putting/don't put|Thói quen, chủ ngữ "he" → doesn't + V nguyên mẫu.
___ your sister often help your mum?|Does/Is/Do|Câu hỏi hiện tại đơn, "your sister" số ít → Does.
I can't talk now. I ___ the floor.|am cleaning/clean/cleans|"now" → hiện tại tiếp diễn: am + V-ing.
My brother ___ to do the laundry.|wants/is wanting/want|"want" chỉ mong muốn, không chia tiếp diễn → wants.
Mum isn't home at the moment. She ___ for groceries.|is shopping/shops/shop|"at the moment" → hiện tại tiếp diễn.
We ___ our grandparents every weekend.|visit/visits/are visiting|"every weekend" → hiện tại đơn; "we" đi với V nguyên mẫu.`,
u2:`The phone is ringing. I ___ it.|will answer/am going to answer/answer|Quyết định ngay lúc nói → will + V.
We have bought the trees. We ___ them this Sunday.|are going to plant/will plant maybe/plant|Đã có kế hoạch từ trước → be going to + V.
Look at those dark clouds! It ___.|is going to rain/will rains/rains|Có dấu hiệu ngay trước mắt → be going to.
I think people ___ more electric cars in the future.|will use/are using/used|"I think" + dự đoán → will + V.
The rubbish ___ every day.|is collected/collects/is collecting|Rác được thu gom → bị động hiện tại: is + V3.
These trees ___ last year.|were planted/planted/was planted|"last year", cây được trồng, số nhiều → were + V3.
A lot of paper ___ in schools every day.|is used/uses/are used|"paper" không đếm được → is + V3.
The park ___ by the students yesterday.|was cleaned/cleaned/is cleaned|"yesterday" + by → was + V3.
Plastic bags ___ to wrap food.|are used/use/is used|Túi được dùng, số nhiều → are + V3.
Don't worry. I ___ you carry these bags.|will help/am going to help/helped|Đề nghị giúp ngay lúc nói → will + V.`,
u3:`I like pop music, ___ my sister likes folk music.|but/so/or|Hai ý trái ngược → but.
He practised hard, ___ he won the competition.|so/but/or|Vế sau là kết quả → so.
You can play the guitar, ___ you can sing.|or/but/so|Đưa ra lựa chọn → or.
She sings well, ___ she plays the piano beautifully.|and/or/but|Thêm ý cùng chiều → and.
They decided ___ a music show.|to hold/hold/holding|decide + to V.
My parents let me ___ to the concert.|go/to go/going|let + người + V nguyên mẫu (không "to").
The sad song made her ___.|cry/to cry/crying|make + người + V nguyên mẫu.
I want ___ a famous singer.|to become/become/becoming|want + to V.
We hope ___ the first prize.|to win/win/winning|hope + to V.
The teacher asked us ___ the lyrics.|to learn/learn/learning|ask + người + to V.`,
u4:`I ___ when the phone rang.|was cooking/cooked/am cooking|Việc đang xảy ra thì việc khác xen vào → was/were + V-ing.
While we were cleaning the park, it ___ to rain.|started/was starting/starts|Việc xen vào → quá khứ đơn.
They ___ clothes to poor children last month.|donated/were donating/donate|"last month", việc đã xong → quá khứ đơn.
What ___ at 8 p.m. yesterday?|were you doing/did you do/are you doing|Giờ cụ thể trong quá khứ → quá khứ tiếp diễn.
She ___ the volunteer club in 2025.|joined/was joining/has joined|Năm cụ thể trong quá khứ → quá khứ đơn.
___ I was walking home, I met an old friend.|While/When did/During|While + quá khứ tiếp diễn.
He ___ TV when I came.|was watching/watched/is watching|Đang xem thì tôi đến → was + V-ing.
We ___ the old lady yesterday because we were busy.|didn't visit/weren't visiting/don't visit|Phủ định quá khứ đơn → didn't + V nguyên mẫu.
They were playing football when they ___ the lost dog.|saw/were seeing/see|Việc xen vào → quá khứ đơn của see là saw.
At this time last Sunday, I ___ at the orphanage.|was helping/helped/help|"At this time last Sunday" → quá khứ tiếp diễn.`,
u5:`I ___ this laptop for two years.|have had/had/has|"for two years", còn kéo dài đến nay → have + V3.
She ___ in this lab since 2020.|has worked/worked/have worked|"since 2020" → has + V3.
Have you ever ___ a robot?|seen/saw/see|have + V3: see – saw – seen.
They have just ___ a new app.|invented/invent/inventing|have just + V3.
I enjoy ___ games on my phone.|playing/to play/play|enjoy + V-ing.
You should avoid ___ your phone at night.|using/to use/use|avoid + V-ing.
He decided ___ a new computer.|to buy/buying/buy|decide + to V.
She is interested in ___ about AI.|learning/to learn/learn|Sau giới từ (in) → V-ing.
We use computers ___ with friends.|to communicate/communicating/communicate|use ... to V: chỉ mục đích.
We ___ our homework yet.|haven't finished/didn't finish/hasn't finished|"yet" → hiện tại hoàn thành; "we" đi với haven't.`,
u6:`Men and women should ___ equally.|be treated/treat/be treat|Bị động khuyết thiếu: should + be + V3.
This work can ___ by both men and women.|be done/do/be did|can + be + V3: do – did – done.
Domestic violence must ___.|be stopped/stop/be stopping|must + be + V3.
Girls should ___ to go to school.|be allowed/allow/be allow|Các em được cho phép → should + be + V3.
Equal pay must ___ to women.|be given/give/be gave|must + be + V3: give – gave – given.
The operation will ___ by a female surgeon.|be performed/perform/performed|will + be + V3.
Children may ___ at home by their grandparents.|be looked after/look after/be look after|may + be + V3, giữ nguyên "after".
Women ___ not be forced to give up their jobs.|should/are/have|Cần động từ khuyết thiếu đứng trước "not be + V3".
This problem can't ___ in one day.|be solved/solve/be solve|can't + be + V3.
More women should ___ in this company.|be employed/employ/be employing|should + be + V3.`,
u7:`This city is ___ than my hometown.|bigger/more big/biggest|Tính từ ngắn: big → bigger + than.
This lesson is ___ than the last one.|more difficult/difficulter/most difficult|Tính từ dài: more + adj + than.
UNICEF is one of ___ organisations in the world.|the most famous/more famous/the famousest|So sánh nhất tính từ dài: the most + adj.
Her English is ___ than mine.|better/gooder/more good|good → better (bất quy tắc).
August is ___ month of the year here.|the hottest/hotter/the most hot|So sánh nhất tính từ ngắn: the + adj-est.
This is the ___ result I have ever had.|worst/worse/baddest|bad → worse → the worst.
Vietnamese goods are ___ now than before.|cheaper/more cheap/cheapest|cheap → cheaper + than.
Lan is the ___ student in our group.|most active/more active/activest|So sánh nhất tính từ dài: the most + adj.
This book is ___ than that one.|more interesting/interestinger/most interesting|Tính từ dài: more + adj + than.
Life is ___ than it was in the past.|easier/more easy/easyer|Tận cùng -y đổi thành -ier: easy → easier.`,
u8:`The teacher ___ teaches us maths is very kind.|who/which/whose|Chỉ người, làm chủ ngữ → who.
This is the app ___ helps me learn English.|which/who/whose|Chỉ vật → which.
The boy ___ laptop is broken is my friend.|whose/who/which|Laptop CỦA cậu bé → whose + danh từ.
Blended learning is a method ___ I really like.|that/who/whose|Chỉ vật → that (hoặc which).
Students ___ study online need a good internet connection.|who/which/whose|Chỉ người, làm chủ ngữ → who.
I met a girl ___ mother is a scientist.|whose/who/that|Mẹ CỦA cô bé → whose + danh từ.
The book ___ I am reading is useful.|which/who/whose|Chỉ vật → which.
My father, ___ is 45, is learning English online.|who/that/which|Có dấu phẩy, chỉ người → who; không dùng that.
Ha Noi, ___ is the capital of Viet Nam, has many schools.|which/that/who|Có dấu phẩy, chỉ nơi chốn/vật → which; không dùng that.
The man ___ is talking to my mum is our teacher.|that/which/whose|Chỉ người → who hoặc that.`,
u9:`She said that she ___ tired.|was/is/has been|Tường thuật lùi thì: am/is → was.
He said that he ___ trees the next day.|would plant/will plant/plants|will → would; tomorrow → the next day.
Lan said she ___ in a green club.|worked/works/is working|Hiện tại đơn lùi thành quá khứ đơn.
He asked me where I ___.|lived/did I live/do I live|Câu hỏi tường thuật không đảo ngữ: S + V.
She asked me ___ I liked animals.|if/that/what|Câu hỏi Yes/No → if hoặc whether.
"I can swim," he said. → He said he ___ swim.|could/can/will|can → could.
The teacher ___ us that forests were important.|told/said/asked|tell + người; say không đi trực tiếp với người.
They said they had visited the zoo the day ___.|before/ago/last|yesterday → the day before.
She said that they ___ the beach at that time.|were cleaning/are cleaning/clean|are cleaning → were cleaning.
Nam said that he ___ help us.|would/will/can|will → would.`,
u10:`If it ___ tomorrow, we will stay at home.|rains/will rain/rained|Điều kiện loại 1: If + hiện tại đơn, will + V.
If tourists leave litter, the beach ___ dirty.|will become/would become/became|Loại 1: mệnh đề chính dùng will + V.
If I ___ rich, I would travel around the world.|were/am/will be|Loại 2 (không có thật): If + were.
If we had more time, we ___ the cave.|would explore/will explore/explore|Loại 2: would + V.
What would you do if you ___ a wild animal?|saw/see/will see|Loại 2: If + quá khứ đơn.
You ___ local culture better if you stay in a homestay.|will understand/would understand/understood|Mệnh đề if ở hiện tại đơn → loại 1 → will + V.
If I were you, I ___ a local tour guide.|would hire/will hire/hired|"If I were you" là lời khuyên, loại 2 → would + V.
If we don't protect nature, animals ___ their homes.|will lose/would lose/lost|Loại 1 → will + V.
If she ___ near the park, she would go there every day.|lived/lives/will live|Loại 2: If + quá khứ đơn.
Unless you hurry, you ___ the bus.|will miss/would miss/missed|Unless = If not; loại 1 → will + V.`};

// Unit | thẻ lỗi | cách nhớ | câu sai | câu đúng
window.SEED_TAGS = `u1|Nhầm hiện tại đơn / tiếp diễn|every, usually, often → hiện tại đơn. now, Look!, at the moment → am/is/are + V-ing.|She is cooking every day.|She cooks every day.
u1|Quên -s/-es với he, she, it|He / She / It + V-s hoặc V-es.|My mother cook dinner.|My mother cooks dinner.
u1|Nhầm do / make|do the housework, do the laundry; make the bed, make a cake.|make the housework|do the housework
u2|Nhầm will / be going to|Nghĩ ra ngay lúc nói → will. Đã có kế hoạch hoặc dấu hiệu → be going to.|Look at the clouds! It will rain.|Look at the clouds! It is going to rain.
u2|Quên "be" trong câu bị động|Bị động = be + V3/ed.|Trees planted every year.|Trees are planted every year.
u2|Nhầm V2 / V3 trong bị động|Sau "be" luôn dùng cột 3 (V3).|The letter was wrote.|The letter was written.
u3|Nhầm and / but / so / or|and: thêm; but: trái ngược; so: kết quả; or: lựa chọn.|He was ill, but he stayed at home.|He was ill, so he stayed at home.
u3|Quên let / make + V nguyên mẫu|let, make + người + V, không có "to".|She lets me to go out.|She lets me go out.
u3|Quên "the" trước nhạc cụ|play THE guitar, nhưng play football (thể thao không có the).|I play guitar.|I play the guitar.
u3|Nhầm tính từ -ed / -ing|-ed: cảm xúc của người. -ing: tính chất của vật, việc.|I am boring with this song.|I am bored with this song.
u4|Nhầm quá khứ đơn / tiếp diễn|Đang xảy ra → was/were + V-ing. Việc xen vào → V2/ed.|I cooked when the phone rang.|I was cooking when the phone rang.
u4|Nhầm when / while|while + quá khứ tiếp diễn; when + quá khứ đơn.|While he came, I was reading.|When he came, I was reading.
u4|Quên V nguyên mẫu sau didn't|didn't + V nguyên mẫu.|She didn't went.|She didn't go.
u5|Quên avoid / enjoy + V-ing|avoid, enjoy, finish, mind + V-ing.|avoid to use|avoid using
u5|Nhầm since / for|since + mốc thời gian; for + khoảng thời gian.|for 2020|since 2020
u5|Nhầm quá khứ đơn / hiện tại hoàn thành|yesterday, ago, in 2020 → quá khứ đơn. since, for, yet, just → have/has + V3.|I have seen him yesterday.|I saw him yesterday.
u5|Nhầm chính tả hobbit / hobby|hobby = sở thích; số nhiều là hobbies.|My hobbit is singing.|My hobby is singing.
u6|Nhầm bị động khuyết thiếu|can / should / must / will + BE + V3.|Women should treated equally.|Women should be treated equally.
u6|Nhầm equal / equality|equal (adj) đứng trước danh từ; equality (n) là sự bình đẳng.|equality rights|equal rights
u6|Quên "to" sau force / allow|force, allow + người + TO + V.|They allow girls go to school.|They allow girls to go to school.
u7|Quên "than" trong so sánh hơn|adj-er / more adj + THAN.|He is taller me.|He is taller than me.
u7|Dùng "more" với tính từ ngắn|Tính từ ngắn thêm -er; tính từ dài dùng more.|more big|bigger
u7|Quên "the" trong so sánh nhất|THE + adj-est / THE most + adj.|She is tallest girl.|She is the tallest girl.
u8|Nhầm who / which|who: người; which: vật; that: cả hai.|the book who I read|the book which I read
u8|Nhầm who / whose|whose + danh từ = "của người đó".|the boy who bike is new|the boy whose bike is new
u8|Dùng "that" sau dấu phẩy|Sau dấu phẩy chỉ dùng who / which / whose.|Ha Noi, that is the capital, ...|Ha Noi, which is the capital, ...
u9|Quên lùi thì khi tường thuật|is → was; will → would; can → could; V → V2.|He said he will come.|He said he would come.
u9|Nhầm say / tell|tell + người; say (that) + câu.|She said me that ...|She told me that ...
u9|Đảo ngữ trong câu hỏi tường thuật|Từ hỏi + chủ ngữ + động từ, không dùng do/does/did.|He asked where did I live.|He asked where I lived.
u10|Dùng "will" sau if|Sau if (loại 1) dùng hiện tại đơn.|If it will rain, ...|If it rains, ...
u10|Nhầm điều kiện loại 1 / loại 2|Có thể xảy ra: If + V(s), will. Không có thật: If + V2/were, would.|If I were rich, I will travel.|If I were rich, I would travel.`;
