// Khung mẫu cho 4 nhóm chủ đề. [S] = chủ ngữ của từng đề. Từ trong <...> đổi được bằng từ thay thế.
window.SEED_TEMPLATES = {
  place: '[S] is a very <nice> place. I often go there with my family or friends. I like the <lively atmosphere> there. I listen to music on the way home, and it helps me <relax>.',
  person: '[S] is a very <nice> person. We often listen to music together after a <busy> day. Music helps us <relax>. I feel <happy> when we are together.',
  activity: '[S] is a <nice> activity. I often do it at the weekend. After that, I listen to music at home. It helps me <relax> after a <busy> week.',
  thing: '[S] is very <nice> and <useful>. I use it almost every day. I often listen to music when I use it. It helps me <relax> and feel <happy>.'
};
window.GROUP_NAMES = {place:'Nơi chốn', person:'Người & Gia đình', activity:'Hoạt động & Thể thao', thing:'Đồ vật & Sở thích'};
window.SEED_SWAPS = {
  'nice':['pretty','cool','lovely','calm'],
  'lively atmosphere':['great energy','fun feeling'],
  'peaceful':['calm','quiet'],
  'relax':['rest','chill out'],
  'happy':['glad','great'],
  'busy':['long','hard'],
  'useful':['helpful','handy'],
  'important':['key','big'],
  'beautiful':['pretty','lovely'],
  'interesting':['fun','cool'],
  'delicious':['tasty','yummy'],
  'favourite':['best-loved','top'],
  'environment':['nature'],
  'opportunity':['chance'],
  'purchase':['buy'],
  'approximately':['about'],
  'frequently':['often'],
  'experience':['time'],
  'comfortable':['cosy','easy'],
  'extremely':['very','so'],
  'difficult':['hard'],
  'especially':['most of all'],
  'participate':['join'],
  'communicate':['talk'],
  'entertainment':['fun'],
  'accommodation':['place to stay'],
  'unforgettable':['great'],
  'responsibility':['duty','job'],
  'necessary':['needed']
};
// @nhóm|unit|tên tiếng Việt|đề tiếng Anh|chủ ngữ|khung riêng (nếu có) rồi 3 câu dễ (+) và 2 câu khó (*)
window.SEED_SPEAKING = `
@place|u2|Công viên gần nhà|Talk about a park near your home.|The park near my house
+Do you often go to the park?~Yes, I do. I go there every weekend.
+Is the park big or small?~It is quite small, but it is very clean.
+Who do you go there with?~I go there with my best friend.
*What activities do people do in the park?~They walk, play badminton and listen to music.
*What makes the park a good place to relax?~It has many green trees and fresh air.
@place|u10|Bãi biển|Talk about a beach you like.|The beach in my city
+Do you like going to the beach?~Yes, I do. It helps me relax.
+When do you usually go there?~I usually go there in summer.
+Can you swim?~Yes, I can, but not very well.
*What kind of activities can tourists do there?~They can swim, play volleyball and take photos.
*How does the beach make you feel?~I feel happy and calm when I hear the sea.
@place|u8|Trường học của em|Talk about your school.|My school
+Is your school far from your house?~No, it isn't. It is about two kilometres away.
+Do you like your school?~Yes, I do. My friends and teachers are very kind.
+How many students are there in your class?~There are about forty students.
*What makes your school a good place to study?~It has good teachers and a big library.
*What kind of activities does your school have?~It has a music club and many sports games.
@place|u3|Quán cà phê yêu thích|Talk about your favourite café.|My favourite café
+Do you often go to a café?~Yes, I do. I go there once a week.
+What do you usually drink?~I usually drink orange juice.
+Is there music in the café?~Yes, there is. They play soft music.
*What kind of music do they play there?~They play soft pop music. It helps me relax.
*What makes this café different from other cafés?~It has live music on Saturday evenings.
@place|u8|Thư viện|Talk about a library you know.|The school library|[S] is a very <nice> place. I often go there with my friends after class. I like it because it is <peaceful>. I listen to soft music there with my headphones, and it helps me <relax>.
+Do you like reading books?~Yes, I do. I like comic books.
+Is the library quiet?~Yes, it is. It is very quiet.
+How often do you go there?~I go there twice a week.
*What kind of books do you borrow from the library?~I borrow English books and short stories.
*How does the library help you study better?~It is quiet, so I can focus on my work.
@place|u5|Trung tâm mua sắm|Talk about a shopping mall.|The shopping mall in my city
+Do you like shopping?~Yes, I do, but I don't buy many things.
+Is the mall crowded at weekends?~Yes, it is. It is very crowded.
+Who do you go shopping with?~I go shopping with my mother.
*What activities can teenagers do at a mall?~They can watch films, eat and play games.
*What makes shopping malls popular?~They have many shops, and they are cool in summer.
@place|u9|Vườn quốc gia|Talk about a national park.|Cuc Phuong National Park|[S] is a very <beautiful> place. I want to go there with my class. I like it because it is green and <peaceful>. The sound of birds is like music, and it helps people <relax>.
+Do you like nature?~Yes, I do. I love trees and animals.
+Are there many animals in the park?~Yes, there are. There are many birds and monkeys.
+Do you want to visit a national park?~Yes, I do. I want to go with my class.
*What makes national parks important?~They protect wild animals and forests.
*How can visitors help to protect the park?~They shouldn't litter or pick flowers.
@place|u10|Làng quê|Talk about the countryside.|My home village|[S] is a very <nice> place. I often go there with my family in summer. I like it because it is <peaceful>. I listen to music under the trees, and it helps me <relax>.
+Do you often visit the countryside?~Yes, I do. I visit my grandparents there.
+Is the air fresh there?~Yes, it is. The air is very fresh.
+What do you like about the countryside?~I like the green fields.
*What activities do you do in the countryside?~I ride a bike, fly a kite and go fishing.
*How is life in the countryside different from life in the city?~It is quieter, and people live more slowly.
@place|u7|Chợ đêm|Talk about a night market.|The night market
+Do you like street food?~Yes, I do. I love grilled corn.
+Is the night market crowded?~Yes, it is, especially at weekends.
+When does the market open?~It opens at about 6 p.m.
*What kind of things can people buy there?~They can buy clothes, food and small gifts.
*What makes the night market interesting for foreign visitors?~They can try local food and listen to live music.
@place|u10|Làng nghề truyền thống|Talk about a craft village.|Bat Trang craft village
+Is there a craft village near your home?~No, there isn't, but I know Bat Trang village.
+Do you like handmade things?~Yes, I do. They are very pretty.
+Do tourists visit this village?~Yes, they do. Many tourists go there.
*What activities can tourists do in a craft village?~They can make a cup and buy souvenirs.
*How does tourism help the local people?~It gives them jobs and more money.
@person|u1|Mẹ của em|Talk about your mother.|My mother
+How old is your mother?~She is forty-two years old.
+Does your mother cook well?~Yes, she does. Her food is delicious.
+Do you help your mother with the housework?~Yes, I do. I do the washing-up.
*What activities do you and your mother do together?~We cook dinner and listen to music.
*What makes your mother special to you?~She always listens to me and helps me.
@person|u1|Bố của em|Talk about your father.|My father
+What does your father do?~He is a driver.
+Is your father busy?~Yes, he is, but he has dinner with us every day.
+Does your father do housework?~Yes, he does. He does the heavy lifting.
*What kind of music does your father like?~He likes old songs. They help him relax.
*How does your father support your family?~He works hard and takes care of us.
@person|u8|Bạn thân|Talk about your best friend.|My best friend
+What is your best friend's name?~Her name is Mai.
+Are you in the same class?~Yes, we are. We sit next to each other.
+Do you often talk on the phone?~Yes, we do. We talk every evening.
*What activities do you often do together?~We study, listen to music and play badminton.
*What makes a good friend?~A good friend is kind and helps you in hard times.
@person|u8|Thầy cô tiếng Anh|Talk about your English teacher.|My English teacher
+Is your English teacher friendly?~Yes, she is. She smiles a lot.
+Do you like English lessons?~Yes, I do, but they are a bit difficult.
+Does your teacher use songs in class?~Yes, she does. Songs help us learn new words.
*What makes her lessons interesting?~She uses games and songs in her lessons.
*How does your teacher help weak students?~She speaks slowly and explains again.
@person|u1|Anh chị em|Talk about your brother or sister.|My sister
+Do you have any brothers or sisters?~Yes, I do. I have one sister.
+Is she older or younger than you?~She is younger than me.
+Do you share a room?~Yes, we do. We share a small room.
*What activities do you do with your sister?~We play games and listen to music.
*How do you divide the housework at home?~I do the washing-up, and she cleans the floor.
@person|u1|Ông bà|Talk about your grandparents.|My grandmother
+Do you live with your grandmother?~No, I don't. She lives in the countryside.
+Is she healthy?~Yes, she is. She walks every morning.
+Do you often visit her?~Yes, I do. I visit her every month.
*What kind of stories does she tell you?~She tells me old stories about our village.
*What makes you feel close to her?~She cooks for me and listens to me.
@person|u3|Ca sĩ yêu thích|Talk about your favourite singer.|My favourite singer|[S] has a very <beautiful> voice. I often listen to her songs after a <busy> day. Her music helps me <relax>. I feel <happy> when I hear it.
+Do you listen to music every day?~Yes, I do. Music helps me relax.
+Is your favourite singer Vietnamese?~Yes, she is. She is from Ha Noi.
+Can you sing her songs?~Yes, I can sing some of them.
*What kind of music does she sing?~She sings pop music and slow songs.
*What makes this singer popular?~She has a good voice and she is very friendly.
@person|u4|Một tình nguyện viên|Talk about a person who helps the community.|My neighbour Lan
+Does she help other people?~Yes, she does. She helps old people.
+Is she a student?~Yes, she is. She studies at university.
+Do you want to be a volunteer?~Yes, I do. I want to help poor children.
*What activities does a volunteer do?~They give food, teach children and clean the streets.
*How does volunteering help young people?~They make friends and learn useful skills.
@person|u6|Một người phụ nữ em ngưỡng mộ|Talk about a woman you admire.|My aunt
+What does your aunt do?~She is a doctor in a hospital.
+Is her job difficult?~Yes, it is. She works very hard.
+Do you want to have the same job?~No, I don't. I want to be a teacher.
*What makes you admire her?~She works hard, and she is kind to everyone.
*What kind of jobs can both men and women do?~They can do any job, such as pilot or nurse.
@person|u7|Bạn nước ngoài|Talk about a friend from another country.|My friend from Japan
+Do you have any foreign friends?~Yes, I do. I have a friend from Japan.
+Do you speak English with your friend?~Yes, I do. It helps me practise.
+Does your friend like Vietnamese food?~Yes, she does. She loves pho.
*What kind of things do you talk about?~We talk about music, food and school.
*How does having foreign friends help you?~I learn about new cultures and speak better English.
@activity|u7|Chơi cầu lông|Talk about playing badminton.|Playing badminton
+Do you often play badminton?~Yes, I do. I play it on Sundays.
+Who do you play with?~I play with my brother.
+Is badminton easy to learn?~Yes, it is. You only need a racket.
*What makes badminton popular in Viet Nam?~It is cheap, and people can play it anywhere.
*How does playing sports help you?~It keeps me healthy, and it helps me relax.
@activity|u7|Chơi bóng đá|Talk about playing football.|Playing football
+Do you like football?~Yes, I do. I like watching it on TV.
+Where do you play football?~I play it in the school yard.
+Are you in the school team?~No, I'm not, but I play with my friends.
*What makes football more exciting than other sports?~It is a team game, and everyone can cheer.
*How does football bring people together?~People watch it together and feel happy.
@activity|u10|Bơi lội|Talk about swimming.|Swimming
+Can you swim?~Yes, I can. I learned it last summer.
+Where do you go swimming?~I go to the pool near my house.
+Is swimming good for your health?~Yes, it is. It makes me strong.
*What makes swimming important for children?~It helps them stay safe in water.
*How do you feel after swimming?~I feel tired but very relaxed.
@activity|u1|Nấu ăn|Talk about cooking.|Cooking with my mother
+Can you cook?~Yes, I can cook some simple dishes.
+What food can you cook?~I can cook eggs and noodles.
+Do you like cooking?~Yes, I do. I listen to music when I cook.
*What kind of food does your family like?~We like fish, vegetables and soup.
*What makes cooking an important life skill?~We can eat healthy food and save money.
@activity|u1|Làm việc nhà|Talk about doing housework.|Doing housework
+Do you do housework every day?~Yes, I do. I do the washing-up.
+Do you like cleaning the floor?~No, I don't, but it is my duty.
+Who does the cooking in your family?~My mother does the cooking.
*What are the benefits of doing housework together?~It makes our family bond stronger.
*How do you make housework more fun?~I listen to music when I clean the house.
@activity|u3|Nghe nhạc|Talk about listening to music.|Listening to music|[S] is a <nice> hobby. I often do it in the evening. I like soft songs because they are <peaceful>. Music helps me <relax> after a <busy> day.
+Do you like listening to music?~Yes, I do. Music helps me relax.
+When do you listen to music?~I listen to music before I go to bed.
+Can you play a musical instrument?~No, I can't, but I want to learn the guitar.
*What kind of music do you like best?~I like pop music because it is fun.
*How does music help you when you feel sad?~A happy song makes me feel better.
@activity|u4|Hoạt động tình nguyện|Talk about a volunteer activity.|Cleaning up the neighbourhood
+Have you ever done volunteer work?~Yes, I have. I cleaned the park with my class.
+Did you enjoy it?~Yes, I did. It was tiring but fun.
+Do you want to do it again?~Yes, I do. I want to do it next month.
*What activities can students do to help the community?~They can pick up litter and donate old books.
*How did you feel after the activity?~I felt happy because the street was clean.
@activity|u2|Đi xe đạp|Talk about cycling.|Cycling
+Do you go to school by bike?~Yes, I do. It takes ten minutes.
+Is cycling good for the environment?~Yes, it is. It doesn't make smoke.
+Do you cycle at weekends?~Yes, I do. I cycle around the lake.
*What makes cycling a green activity?~Bikes don't use petrol, so the air is cleaner.
*What activities can you do to live green?~I can save water, recycle and use less plastic.
@activity|u8|Học tiếng Anh trực tuyến|Talk about learning English online.|Learning English online
+Do you learn English online?~Yes, I do. I use an app on my phone.
+Is it easy to learn online?~Yes, it is, but I need good internet.
+How long do you study every day?~I study for about twenty minutes.
*What makes online learning better than traditional learning?~I can study at any time and watch the lesson again.
*How do English songs help you learn?~I learn new words and how to say them.
@activity|u9|Trồng cây|Talk about planting trees.|Planting trees
+Have you ever planted a tree?~Yes, I have. I planted one at school.
+Is there a garden at your school?~Yes, there is. It is small but pretty.
+Do you like looking after plants?~Yes, I do. I water them every day.
*What makes trees important for the environment?~They give us clean air and homes for animals.
*How can students protect the environment?~They can plant trees and stop using plastic bags.
@thing|u5|Điện thoại thông minh|Talk about your smartphone.|My smartphone
+Do you have a smartphone?~Yes, I do. My parents bought it for me.
+Do you use it every day?~Yes, I do. I use it to listen to music.
+Is it new?~No, it isn't. I have had it for two years.
*What activities do you do on your phone?~I listen to music, chat and learn English.
*How does your phone help you study?~I look up new words and watch lessons.
@thing|u5|Máy tính xách tay|Talk about a laptop.|My laptop
+Do you have a laptop?~Yes, I do. I share it with my sister.
+Is it heavy?~No, it isn't. It is quite light.
+Do you play games on it?~Yes, sometimes. I play at weekends.
*What makes a laptop more useful than a phone?~The screen is bigger, and it is easier to type.
*What kind of work do you do on your laptop?~I write essays and join online classes.
@thing|u5|Tai nghe|Talk about your headphones.|My pair of headphones
+Do you use headphones every day?~Yes, I do. I use them on the bus.
+Are they expensive?~No, they aren't. They are quite cheap.
+What colour are they?~They are black.
*What makes headphones useful in public places?~You can listen to music and not disturb others.
*How can headphones be bad for you?~Loud music can hurt your ears.
@thing|u2|Xe đạp|Talk about your bicycle.|My bicycle|[S] is very <nice> and <useful>. I ride it to school every day. After school, I ride it around the lake and then listen to music. It helps me <relax> and feel <happy>.
+Do you have a bicycle?~Yes, I do. It is blue.
+Who gave it to you?~My father gave it to me.
+Can you repair your bicycle?~No, I can't. My father helps me.
*What makes a bicycle better than a motorbike?~It is cheaper, and it doesn't pollute the air.
*How does riding a bike keep you healthy?~It is good exercise for my legs and heart.
@thing|u3|Đàn ghi-ta|Talk about a musical instrument.|My guitar
+Can you play the guitar?~Yes, I can play some easy songs.
+Is it difficult to learn?~Yes, it is a bit difficult at first.
+How often do you practise?~I practise three times a week.
*What kind of songs do you play?~I play slow pop songs.
*What makes playing an instrument good for you?~It helps me relax and feel more confident.
@thing|u8|Quyển sách yêu thích|Talk about your favourite book.|My favourite book|[S] is very <nice> and <interesting>. I read it almost every night. I listen to soft music when I read. It helps me <relax> and learn new things.
+Do you like reading?~Yes, I do. I read before I go to bed.
+Is it a long book?~No, it isn't. It has about one hundred pages.
+Who gave you this book?~My best friend gave it to me.
*What kind of book is it?~It is a book of short, funny stories.
*What makes this book interesting?~The stories are funny, and the pictures are pretty.
@thing|u1|Món quà sinh nhật|Talk about a birthday present.|My birthday present
+Do you like getting presents?~Yes, I do. I love presents.
+Who gave you the present?~My parents gave it to me.
+Do you still use it?~Yes, I do. I use it every day.
*What makes this present special to you?~My parents saved money to buy it for me.
*What kind of presents do teenagers like?~They like headphones, clothes and books.
@thing|u8|Ứng dụng học tập|Talk about a learning app.|My English learning app
+Do you use any learning apps?~Yes, I do. I use one to learn new words.
+Is the app free?~Yes, it is. I don't pay any money.
+Do you use it every day?~Yes, I do. I learn five words a day.
*How does the app help you learn better?~It has pictures and sounds, so I remember longer.
*What makes an app good for students?~It is easy to use, short and fun.
@thing|u2|Bình nước dùng lại|Talk about a reusable water bottle.|My reusable water bottle|[S] is very <nice> and <useful>. I take it to school every day. It helps me save money and use less plastic. I drink water, listen to music and <relax> between lessons.
+Do you bring a water bottle to school?~Yes, I do. I bring it every day.
+Is it made of plastic?~No, it isn't. It is made of steel.
+How much water do you drink a day?~I drink about two litres.
*What makes reusable bottles better than plastic ones?~We can use them many times, so there is less waste.
*How can we use less plastic at school?~We can bring our own bottles and boxes.
@thing|u1|Cuốn album gia đình|Talk about your family photo album.|My family photo album|[S] is very <nice> and <important> to me. I look at it with my mother at weekends. We often listen to old songs at the same time. It helps us <relax> and feel <happy>.
+Do you like taking photos?~Yes, I do. I take photos with my phone.
+How many photos are there in the album?~There are about fifty photos.
+Who made the album?~My mother made it.
*What kind of photos are in the album?~They are photos of birthdays and holidays.
*What makes old photos important to a family?~They help us remember happy times together.
`;
