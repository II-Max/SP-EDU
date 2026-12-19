const CLOZE_PASSAGES = [
  // ==================== CỤM 1A ====================
  {
    id: 'p-1A-1',
    clusterId: 'cluster-1A',
    title: 'Giao tiếp phi ngôn ngữ & Lời nói',
    text: 'In face-to-face talks, a simple hand {{0}} often speaks louder than a long {{1}}. Good listeners pay attention to {{2}} visual {{3}} such as eye contact and facial expressions. These signs help speakers {{4}} their true emotions and sometimes {{5}} feelings they do not say directly. Speaking in a polite {{6}} also prevents your message from sounding like {{7}}.',
    answers: ['gesture', 'utterance', 'subtle', 'cues', 'convey', 'imply', 'manner', 'nonsense'],
    translation: 'Trong giao tiếp trực tiếp, một cử chỉ tay đơn giản thường có sức nặng hơn một lời phát ngôn dài. Người biết lắng nghe chú ý đến những tín hiệu thị giác tinh tế như ánh mắt và nét mặt. Những dấu hiệu này giúp người nói truyền đạt cảm xúc thật và đôi khi ngụ ý những cảm xúc họ không nói thẳng ra. Nói năng với thái độ lịch sự cũng giúp thông điệp của bạn không bị nghe như lời vô nghĩa.'
  },
  {
    id: 'p-1A-2',
    clusterId: 'cluster-1A',
    title: 'Âm thanh, Sinh lý & Giao tiếp số',
    text: 'When we speak, our vocal cords {{0}} rapidly, and throat muscles may {{1}} slightly during this {{2}} process. In digital communication, every mouse {{3}} sends an {{4}} to the computer, which quickly produces an {{5}} on the screen. Writers must {{6}} clear ideas carefully so that fast online messages do not {{7}} the real meaning.',
    answers: ['vibrate', 'constrict', 'physiological', 'click', 'input', 'output', 'string together', 'blur'],
    translation: 'Khi chúng ta nói, dây thanh quản rung nhanh và các cơ họng có thể co lại nhẹ trong quá trình sinh lý này. Trong giao tiếp số, mỗi cú nhấp chuột gửi một đầu vào tới máy tính, và máy nhanh chóng tạo ra đầu ra trên màn hình. Người viết phải xâu chuỗi các ý rõ ràng cẩn thận để tin nhắn trực tuyến nhanh không làm mờ ý nghĩa thật.'
  },

  // ==================== CỤM 1B ====================
  {
    id: 'p-1B-1',
    clusterId: 'cluster-1B',
    title: 'Nhận thức & Tư duy phân tích',
    text: 'Human {{0}} shapes our {{1}} of the world around us. Scientists use a {{2}} approach to study the {{3}} of the brain and build a clear {{4}} of mental skills. Through {{5}} experiments, researchers test whether musical {{6}} is {{7}} or learned through years of practice.',
    answers: ['cognition', 'perception', 'systematic', 'complexity', 'classification', 'empirical', 'competence', 'innate'],
    translation: 'Nhận thức của con người định hình cách nhìn nhận của chúng ta về thế giới xung quanh. Các nhà khoa học sử dụng cách tiếp cận có hệ thống để nghiên cứu sự phức tạp của bộ não và xây dựng hệ thống phân loại rõ ràng về các kỹ năng tư duy. Thông qua các thí nghiệm thực tiễn, các nhà nghiên cứu kiểm tra xem năng lực âm nhạc là bẩm sinh hay học được qua nhiều năm rèn luyện.'
  },
  {
    id: 'p-1B-2',
    clusterId: 'cluster-1B',
    title: 'Phân tích dữ liệu & Lập luận',
    text: 'To gain a firm {{0}} of this topic, students must see the {{1}} between opinion and {{2}} evidence. Recent results {{3}} that many learning errors {{4}} a lack of sleep. While most experts {{5}} with this finding, they still {{6}} that other habits may {{7}} part of the gap.',
    answers: ['grasp', 'distinction', 'relevant', 'indicate', 'stem from', 'concur', 'concede', 'account for'],
    translation: 'Để nắm bắt vững chủ đề này, sinh viên phải thấy rõ sự phân biệt giữa ý kiến cá nhân và bằng chứng có liên quan. Các kết quả gần đây chỉ ra rằng nhiều lỗi học tập bắt nguồn từ việc thiếu ngủ. Dù hầu hết chuyên gia đồng ý với phát hiện này, họ vẫn thừa nhận rằng các thói quen khác có thể giải thích cho một phần khoảng cách đó.'
  },

  // ==================== CỤM 1C ====================
  {
    id: 'p-1C-1',
    clusterId: 'cluster-1C',
    title: 'Quan niệm xã hội & Quy chuẩn',
    text: 'It is a common {{0}} that all cultures share the exact same {{1}} rules. What is completely {{2}} in one country may be seen as a strict {{3}} in another. However, {{4}} of traditional values often worry when {{5}} changes happen too fast without a clear {{6}}.',
    answers: ['myth', 'universal', 'mainstream', 'taboo', 'adherents', 'sweeping', 'boundary'],
    translation: 'Một quan niệm sai lầm phổ biến là mọi nền văn hóa đều có cùng các quy tắc toàn cầu giống hệt nhau. Điều hoàn toàn chính thống ở một quốc gia có thể bị coi là cấm kỵ nghiêm ngặt ở nơi khác. Tuy nhiên, những người ủng hộ giá trị truyền thống thường lo lắng khi những thay đổi rộng lớn diễn ra quá nhanh mà không có ranh giới rõ ràng.'
  },
  {
    id: 'p-1C-2',
    clusterId: 'cluster-1C',
    title: 'Ràng buộc & Điều kiện hỗ trợ',
    text: '{{0}} launching the project, the team faced tight budget {{1}} and a strict travel {{2}}. Instead of making an {{3}} decision, the manager looked for {{4}} tools to {{5}} online teamwork. Modern software can {{6}} remote staff to work together and {{7}} smooth communication.',
    answers: ['prior to', 'constraints', 'restriction', 'arbitrary', 'complementary', 'facilitate', 'enable', 'ensure'],
    translation: 'Trước khi khởi động dự án, nhóm đã đối mặt với những ràng buộc ngân sách chặt chẽ và hạn chế đi lại nghiêm ngặt. Thay vì đưa ra quyết định độc đoán, người quản lý tìm kiếm các công cụ bổ sung để hỗ trợ làm việc nhóm trực tuyến. Phần mềm hiện đại có thể cho phép nhân viên từ xa phối hợp cùng nhau và đảm bảo giao tiếp suôn sẻ.'
  },

  // ==================== CỤM 2A ====================
  {
    id: 'p-2A-1',
    clusterId: 'cluster-2A',
    title: 'Chiến lược doanh nghiệp & Năng suất',
    text: 'Senior {{0}} recently launched new green {{1}} to boost factory {{2}} and expand production {{3}}. They plan to {{4}} young customers with a more {{5}} product line that is already {{6}}. By working with a reliable {{7}}, the firm hopes to build strong brand {{8}}.',
    answers: ['executives', 'initiatives', 'productivity', 'capacity', 'target', 'marketable', 'in the works', 'supplier', 'reputations'],
    translation: 'Các nhà điều hành cấp cao gần đây đã triển khai các sáng kiến xanh mới nhằm thúc đẩy năng suất nhà máy và mở rộng năng lực sản xuất. Họ dự định nhắm mục tiêu tới khách hàng trẻ với dòng sản phẩm dễ bán hơn đang trong quá trình thực hiện. Bằng cách hợp tác với nhà cung cấp đáng tin cậy, công ty hy vọng xây dựng danh tiếng thương hiệu vững mạnh.'
  },
  {
    id: 'p-2A-2',
    clusterId: 'cluster-2A',
    title: 'Văn hóa làm việc & Giữ chân nhân sự',
    text: 'To reduce staff {{0}}, modern companies must {{1}} employee well-being and create an {{2}} workplace. When workers feel respected, they show deeper {{3}} and become more {{4}} to their daily tasks. Leaders should also {{5}} fair growth paths and {{6}} regular surveys so that {{7}} employees stay until {{8}}.',
    answers: ['turnover', 'prioritize', 'inclusive', 'commitment', 'dedicated', 'promote', 'conduct', 'ambitious', 'retirement'],
    translation: 'Để giảm tỷ lệ nhân viên nghỉ việc, các công ty hiện đại phải ưu tiên phúc lợi nhân viên và tạo ra môi trường làm việc toàn diện. Khi người lao động thấy được tôn trọng, họ thể hiện sự cam kết sâu sắc hơn và tận tâm hơn với công việc hằng ngày. Lãnh đạo cũng nên thúc đẩy lộ trình thăng tiến công bằng và tiến hành khảo sát thường xuyên để nhân viên tham vọng gắn bó đến khi nghỉ hưu.'
  },

  // ==================== CỤM 2B ====================
  {
    id: 'p-2B-1',
    clusterId: 'cluster-2B',
    title: 'Đạo đức kinh doanh & Hệ quả',
    text: 'Every ethical company must follow core {{0}}, even when facing a tough moral {{1}}. Selling {{2}} goods with a hidden safety {{3}} is a serious {{4}} of consumer trust. Such shortcuts can {{5}} severe legal {{6}} and even cause the sudden {{7}} of the business.',
    answers: ['principles', 'dilemma', 'substandard', 'defect', 'violation', 'bring about', 'repercussions', 'collapse'],
    translation: 'Mọi công ty có đạo đức đều phải tuân thủ các nguyên tắc cốt lõi, ngay cả khi đối mặt với tình huống đạo đức khó xử. Bán hàng dưới tiêu chuẩn có lỗi an toàn ẩn giấu là sự vi phạm nghiêm trọng niềm tin của người tiêu dùng. Những đường tắt như vậy có thể mang lại hậu quả pháp lý nặng nề và thậm chí gây ra sự sụp đổ đột ngột của doanh nghiệp.'
  },
  {
    id: 'p-2B-2',
    clusterId: 'cluster-2B',
    title: 'Cải cách quản trị & Đa dạng',
    text: 'Many startups {{0}} slow {{1}} because it delays {{2}} decisions. Although the cost of reform looks {{3}} at first, the long-term gains are {{4}}. Encouraging workplace {{5}} avoids {{6}} ideas and {{7}} gives the organization clear {{8}} over its rivals.',
    answers: ['be opposed to', 'bureaucracy', 'primary', 'staggering', 'substantial', 'diversity', 'inferior', 'ultimately', 'superiority'],
    translation: 'Nhiều công ty khởi nghiệp phản đối sự quan liêu chậm chạp vì nó làm trì hoãn các quyết định chủ yếu. Dù chi phí cải cách ban đầu trông đáng kinh ngạc, lợi ích dài hạn lại rất đáng kể. Khuyến khích sự đa dạng nơi làm việc giúp tránh các ý tưởng kém hơn và cuối cùng mang lại cho tổ chức sự vượt trội rõ rệt so với đối thủ.'
  },

  // ==================== CỤM 3A ====================
  {
    id: 'p-3A-1',
    clusterId: 'cluster-3A',
    title: 'Định kiến giới & Kỳ vọng xã hội',
    text: 'Old gender {{0}} often label kindness as {{1}} and leadership as {{2}}. These {{3}} views create unfair social {{4}} for both men and women. Looking at the issue from a broader {{5}} helps us see the {{6}} habits that shape each personal {{7}}.',
    answers: ['stereotypes', 'feminine', 'masculine', 'sexist', 'expectations', 'perspective', 'underlying', 'trait'],
    translation: 'Những khuôn mẫu giới cũ thường gắn sự dịu dàng với nữ tính và khả năng lãnh đạo với nam giới. Những quan điểm phân biệt giới tính này tạo ra kỳ vọng xã hội bất công cho cả nam và nữ. Nhìn vấn đề từ góc nhìn rộng hơn giúp ta thấy những thói quen tiềm ẩn định hình từng nét tính cách cá nhân.'
  },
  {
    id: 'p-3A-2',
    clusterId: 'cluster-3A',
    title: 'Hòa nhập văn hóa mới',
    text: 'Moving to a new country can be {{0}} because many cultural rules are {{1}} to newcomers. For example, people in some cities have a strong {{2}} to value strict {{3}} at every meeting. Once these unwritten norms become {{4}}, it is much easier to understand different social {{5}} and {{6}} smoothly.',
    answers: ['tough', 'invisible', 'tendency', 'punctuality', 'apparent', 'dimensions', 'fit in'],
    translation: 'Chuyển đến một đất nước mới có thể khó khăn vì nhiều quy tắc văn hóa là vô hình với người mới. Ví dụ, người dân ở một số thành phố có xu hướng mạnh mẽ đề cao sự đúng giờ nghiêm ngặt ở mọi cuộc họp. Khi những chuẩn mực bất thành văn này trở nên rõ ràng, việc hiểu các góc độ xã hội khác nhau và hòa nhập suôn sẻ sẽ dễ dàng hơn nhiều.'
  },

  // ==================== CỤM 3B ====================
  {
    id: 'p-3B-1',
    clusterId: 'cluster-3B',
    title: 'Vượt qua bất định & Theo đuổi mục tiêu',
    text: 'In times of economic {{0}}, many people feel a strong {{1}} to risk and long for {{2}}. Yet staying {{3}} rarely helps us move forward. Those who {{4}} their personal {{5}} with {{6}} and a {{7}} attitude often grow stronger after every {{8}}.',
    answers: ['uncertainty', 'aversion', 'stability', 'pessimistic', 'pursue', 'quest', 'devotion', 'humble', 'ordeal'],
    translation: 'Trong thời kỳ bất định về kinh tế, nhiều người có ác cảm mạnh với rủi ro và mong mỏi sự ổn định. Tuy nhiên, giữ thái độ bi quan hiếm khi giúp ta tiến lên. Những người theo đuổi hành trình tìm kiếm mục tiêu của mình với sự cống hiến và thái độ khiêm tốn thường trưởng thành mạnh mẽ hơn sau mỗi thử thách.'
  },
  {
    id: 'p-3B-2',
    clusterId: 'cluster-3B',
    title: 'Niềm tin, Chân thực & Giá trị sống',
    text: 'Across the wide {{0}} of human beliefs, no single {{1}} should {{2}} how everyone lives. While some traditions may seem {{3}} to outsiders, local people treat them with deep {{4}}. True {{5}} means avoiding {{6}} shortcuts and refusing to blame every mistake on {{7}} or pure {{8}}.',
    answers: ['spectrum', 'doctrine', 'dictate', 'bizarre', 'reverence', 'authenticity', 'immoral', 'destiny', 'coincidence'],
    translation: 'Trên phổ rộng lớn của niềm tin con người, không một học thuyết đơn lẻ nào nên áp đặt cách sống của tất cả mọi người. Dù một số truyền thống có vẻ kỳ quái với người ngoài, người bản địa vẫn đối xử với chúng bằng sự tôn kính sâu sắc. Tính chân thực thật sự nghĩa là tránh những lối tắt vô đạo đức và không đổ lỗi mọi sai lầm cho định mệnh hay sự trùng hợp ngẫu nhiên.'
  },

  // ==================== CỤM 4A ====================
  {
    id: 'p-4A-1',
    clusterId: 'cluster-4A',
    title: 'Khí quyển & Hiệu ứng nhà kính',
    text: 'Greenhouse gases in the {{0}} {{1}} heat and stop it from escaping into space. Factories and cars {{2}} a {{3}} {{4}} of carbon dioxide every year. As oceans {{5}} more {{6}} energy, warmer water tends to {{7}}, and frozen polar ice begins to {{8}}.',
    answers: ['atmosphere', 'trap', 'emit', 'massive', 'volume', 'absorb', 'thermal', 'expand', 'thaw'],
    translation: 'Khí nhà kính trong khí quyển giữ nhiệt lại và ngăn nó thoát ra ngoài không gian. Nhà máy và ô tô thải ra một khối lượng khí carbon dioxide đồ sộ mỗi năm. Khi đại dương hấp thụ nhiều năng lượng nhiệt hơn, nước ấm có xu hướng giãn nở và băng vùng cực bắt đầu tan chảy.'
  },
  {
    id: 'p-4A-2',
    clusterId: 'cluster-4A',
    title: 'Chu kỳ thời tiết & Biến động khí hậu',
    text: 'Regions near the {{0}} are usually warm and {{1}} because rapid {{2}} feeds the daily rain {{3}}. Normally, seasonal temperatures are fairly {{4}}, though they still {{5}} slightly. Today, scientists observe a sudden {{6}} and a sharp heat {{7}}, proving that human {{8}} are increasing climate {{9}}.',
    answers: ['equator', 'humid', 'evaporation', 'cycle', 'predictable', 'fluctuate', 'shift', 'anomaly', 'factors', 'variability'],
    translation: 'Các khu vực gần đường xích đạo thường ấm và ẩm vì sự bay hơi nhanh nuôi dưỡng chu kỳ mưa hằng ngày. Thông thường, nhiệt độ theo mùa khá dễ dự đoán, dù chúng vẫn biến động nhẹ. Ngày nay, các nhà khoa học quan sát thấy một sự thay đổi đột ngột và hiện tượng nhiệt bất thường rõ rệt, chứng minh rằng các yếu tố con người đang làm tăng tính biến động khí hậu.'
  },

  // ==================== CỤM 4B ====================
  {
    id: 'p-4B-1',
    clusterId: 'cluster-4B',
    title: 'Ô nhiễm nguồn nước & Hệ sinh thái',
    text: 'Heavy reliance on {{0}} fuels and factory waste {{1}} leads to severe water {{2}}. Without proper {{3}}, an {{4}} of toxic chemicals can {{5}} local fish populations to {{6}} rapidly. This {{7}} trend can {{8}} damage natural habitats and {{9}} wider ecological crises.',
    answers: ['nonrenewable', 'outlets', 'contamination', 'filters', 'excess', 'trigger', 'decline', 'adverse', 'severely', 'exacerbate'],
    translation: 'Sự phụ thuộc nặng nề vào nhiên liệu không thể tái tạo và các cửa xả thải nhà máy dẫn đến ô nhiễm nước nghiêm trọng. Nếu không có bộ lọc phù hợp, sự dư thừa hóa chất độc hại có thể kích hoạt sự sụt giảm nhanh chóng của quần thể cá địa phương. Xu hướng bất lợi này có thể làm trầm trọng hơn nữa tổn hại môi trường sống tự nhiên.'
  },
  {
    id: 'p-4B-2',
    clusterId: 'cluster-4B',
    title: 'Đa dạng sinh học & Di dời cư dân',
    text: 'Rising seas make low coastal towns {{0}} and force {{1}} families to {{2}} inland. This large-scale {{3}} is deeply {{4}} for local economies. At the same time, every rare forest {{5}} faces a higher risk of {{6}}, threatening global {{7}}.',
    answers: ['uninhabitable', 'vulnerable', 'relocate', 'displacement', 'consequential', 'mammal', 'extinction', 'biodiversity'],
    translation: 'Nước biển dâng khiến các thị trấn ven biển thấp không thể cư trú được và buộc các gia đình dễ bị tổn thương phải di dời vào đất liền. Sự dịch chuyển quy mô lớn này mang tính hệ quả sâu sắc đối với kinh tế địa phương. Đồng thời, mọi loài động vật có vú quý hiếm trong rừng đều đối mặt nguy cơ tuyệt chủng cao hơn, đe dọa đa dạng sinh học toàn cầu.'
  },

  // ==================== CỤM 4C ====================
  {
    id: 'p-4C-1',
    clusterId: 'cluster-4C',
    title: 'Chính sách khí hậu & Năng lượng sạch',
    text: 'Facing {{0}} heatwaves, governments must {{1}} stricter green laws to {{2}} environmental damage. Clean solar power shows huge {{3}} and offers a {{4}} path toward a sharp {{5}} in carbon output. A {{6}} national plan can {{7}} clean innovation forward.',
    answers: ['intense', 'legislate', 'reverse', 'potential', 'viable', 'reduction', 'comprehensive', 'drive'],
    translation: 'Đối mặt với những đợt nắng nóng dữ dội, chính phủ phải lập pháp các đạo luật xanh nghiêm ngặt hơn để đảo ngược tổn hại môi trường. Điện mặt trời sạch cho thấy tiềm năng to lớn và mở ra con đường khả thi hướng tới giảm mạnh lượng khí thải carbon. Một kế hoạch quốc gia toàn diện có thể đẩy mạnh đổi mới xanh tiến lên.'
  },
  {
    id: 'p-4C-2',
    clusterId: 'cluster-4C',
    title: 'Thúc đẩy chuyển đổi xanh',
    text: 'New battery technologies look very {{0}} and could {{1}} the shift to electric buses {{2}}. Although early investments {{3}}, the long-term savings are clearly {{4}} for cities. One {{5}} success story is Copenhagen, where clean transport has cut emissions steadily.',
    answers: ['promising', 'accelerate', 'dramatically', 'carry a risk', 'advantageous', 'noteworthy'],
    translation: 'Các công nghệ pin mới trông rất đầy hứa hẹn và có thể tăng tốc quá trình chuyển sang xe buýt điện một cách đáng kể. Dù các khoản đầu tư ban đầu mang theo một nguy cơ, khoản tiết kiệm dài hạn rõ ràng rất có lợi cho các thành phố. Một câu chuyện thành công đáng lưu ý là Copenhagen, nơi giao thông sạch đã cắt giảm khí thải đều đặn.'
  },

  // ==================== CỤM 5A ====================
  {
    id: 'p-5A-1',
    clusterId: 'cluster-5A',
    title: 'Xã hội trung cổ & Tôn giáo',
    text: 'Medieval Europe had a strict {{0}} society divided into {{1}} lords, educated {{2}}, and ordinary {{3}}. Scholars often lived inside a quiet {{4}} where they copied books by hand. Although each {{5}} faced harsh winters, these communities managed to {{6}} and even {{7}} for centuries.',
    answers: ['hierarchical', 'noble', 'clergy', 'laypeople', 'monastery', 'generation', 'endure', 'flourish'],
    translation: 'Châu Âu thời Trung cổ có một xã hội phân tầng thứ bậc nghiêm ngặt gồm lãnh chúa quý tộc, tầng lớp tu sĩ có học thức và thường dân. Các học giả thường sống trong tu viện yên tĩnh, nơi họ chép tay sách vở. Dù mỗi thế hệ đều đối mặt với mùa đông khắc nghiệt, các cộng đồng này vẫn chịu đựng được và thậm chí hưng thịnh qua nhiều thế kỷ.'
  },
  {
    id: 'p-5A-2',
    clusterId: 'cluster-5A',
    title: 'Pháo đài cổ & Lịch sử tranh chấp',
    text: 'Ancient kings would {{0}} to build {{1}} stone walls that could stop any foreign {{2}}. After a long military {{3}}, {{4}} every tower in the {{5}} border region showed signs of slow {{6}}.',
    answers: ['go to great lengths', 'fortified', 'invader', 'conquest', 'virtually', 'disputed', 'decay'],
    translation: 'Các vị vua cổ đại sẵn sàng cố gắng hết sức để xây những bức tường đá kiên cố có thể chặn đứng mọi kẻ xâm lược ngoại bang. Sau một cuộc chinh phục quân sự kéo dài, hầu như mọi tòa tháp ở vùng biên giới đang tranh chấp đều xuất hiện dấu hiệu suy tàn chậm rãi.'
  },

  // ==================== CỤM 5B ====================
  {
    id: 'p-5B-1',
    clusterId: 'cluster-5B',
    title: 'Kiến trúc & Hội họa biểu tượng',
    text: 'The {{0}} palace is a true architectural {{1}} with {{2}} gold ceilings and {{3}} garden views. Its strong {{4}} {{5}} attracts millions of visitors who admire the builders’ {{6}}. In famous paintings of the site, artists {{7}} local life in the {{8}}.',
    answers: ['iconic', 'wonder', 'ornate', 'stunning', 'aesthetic', 'appeal', 'mastery', 'portray', 'foreground'],
    translation: 'Cung điện mang tính biểu tượng này là một kỳ quan kiến trúc thực sự với trần nhà mạ vàng lộng lẫy và khung cảnh vườn tuyệt đẹp. Sức hấp dẫn thẩm mỹ mạnh mẽ của nó thu hút hàng triệu du khách ngưỡng mộ sự thành thạo của những người thợ xây. Trong các bức tranh nổi tiếng về địa danh này, họa sĩ phác họa đời sống địa phương ở cận cảnh.'
  },
  {
    id: 'p-5B-2',
    clusterId: 'cluster-5B',
    title: 'Văn học, Dệt may & Phê bình',
    text: 'A {{0}} author decided to {{1}} a {{2}} fantasy novel that mixed poetic {{3}} with a {{4}} plot. Critics wrote a warm {{5}} of this fresh {{6}}. Meanwhile, artisans in the museum were {{7}} showing a traditional {{8}} cape made from soft sheep {{9}}.',
    answers: ['prominent', 'pen', 'phenomenal', 'lyricism', 'mystical', 'critique', 'genre', 'engaged in', 'textile', 'fleece'],
    translation: 'Một tác giả nổi bật đã quyết định sáng tác một tiểu thuyết kỳ ảo phi thường kết hợp thể trữ tình giàu chất thơ với cốt truyện huyền bí. Giới phê bình đã viết bài phê bình đầy thiện cảm về thể loại mới mẻ này. Trong khi đó, các nghệ nhân trong bảo tàng đang tham gia trưng bày chiếc áo choàng dệt truyền thống làm từ lông cừu mềm.'
  },

  // ==================== CỤM 5C ====================
  {
    id: 'p-5C-1',
    clusterId: 'cluster-5C',
    title: 'Ẩm thực lành mạnh & Lối sống',
    text: 'Traditional Vietnamese {{0}} relies on rice as a daily {{1}} and fresh herbs for healthy {{2}}. A simple meal of {{3}} chicken and {{4}} vegetables can {{5}} the body well when eaten {{6}}.',
    answers: ['cuisine', 'staple', 'sustenance', 'roasted', 'nutritious', 'nourish', 'on a regular basis'],
    translation: 'Ẩm thực truyền thống Việt Nam dựa vào gạo như lương thực chủ yếu hằng ngày và rau thơm tươi để cung cấp chất bổ lành mạnh. Một bữa ăn đơn giản gồm gà quay và rau củ bổ dưỡng có thể nuôi dưỡng cơ thể rất tốt khi được ăn thường xuyên.'
  },
  {
    id: 'p-5C-2',
    clusterId: 'cluster-5C',
    title: 'Tiêu dùng xa hoa & Đời sống hiện đại',
    text: 'In cities with {{0}} restaurants, some people host {{1}} banquets and develop {{2}} spending habits. However, young travelers who value high {{3}} often prefer light, simple food over expensive feasts.',
    answers: ['abundant', 'lavish', 'extravagant', 'mobility'],
    translation: 'Ở những thành phố có vô số nhà hàng phong phú, một số người tổ chức các bữa tiệc xa hoa và hình thành thói quen chi tiêu phung phí. Tuy nhiên, những du khách trẻ đề cao sự linh hoạt di động thường thích đồ ăn nhẹ, đơn giản hơn là những bữa tiệc đắt đỏ.'
  },

  // ==================== CỤM 6A ====================
  {
    id: 'p-6A-1',
    clusterId: 'cluster-6A',
    title: 'Cơ chế chữa lành & Tim mạch',
    text: 'Healthy blood {{0}} and strong {{1}} carry oxygen to damaged {{2}} so wounds can {{3}} faster. Soon, a protective {{4}} forms over the cut. Doctors also study how exercise helps {{5}} {{6}} heart disease, slow physical {{7}}, and improve human {{8}}.',
    answers: ['vessel', 'arteries', 'tissues', 'heal', 'scab', 'combat', 'chronic', 'deterioration', 'longevity'],
    translation: 'Mạch máu khỏe mạnh và các động mạch vững chắc mang oxy tới các mô tế bào bị tổn thương để vết thương chữa lành nhanh hơn. Chẳng mấy chốc, một lớp vảy bảo vệ hình thành trên vết cắt. Các bác sĩ cũng nghiên cứu cách tập thể dục giúp chiến đấu với bệnh tim mãn tính, làm chậm sự suy thoái thể chất và cải thiện tuổi thọ con người.'
  },
  {
    id: 'p-6A-2',
    clusterId: 'cluster-6A',
    title: 'Nha khoa, Chỉnh hình & Dược phẩm',
    text: 'A dentist can repair a small tooth {{0}} with a quick {{1}}, while older patients may need a {{2}}. In an {{3}} clinic, surgeons treat a bone {{4}} or {{5}} a {{6}} organ. Scientists carefully measure drug {{7}} and {{8}} so medicines {{9}} pain safely.',
    answers: ['cavity', 'filling', 'denture', 'orthopedic', 'fracture', 'transplant', 'malfunctioning', 'concentration', 'potency', 'block'],
    translation: 'Nha sĩ có thể sửa một lỗ răng sâu nhỏ bằng miếng trám nhanh, trong khi bệnh nhân lớn tuổi có thể cần bộ răng giả. Tại phòng khám chỉnh hình, bác sĩ phẫu thuật điều trị vết nứt xương hoặc cấy ghép cơ quan bị trục trặc. Các nhà khoa học đo cẩn thận nồng độ và hiệu lực thuốc để thuốc ngăn chặn cơn đau an toàn.'
  },

  // ==================== CỤM 6B ====================
  {
    id: 'p-6B-1',
    clusterId: 'cluster-6B',
    title: 'Vật liệu mới & Mô phỏng kỹ thuật',
    text: 'Engineers use software to {{0}} stress on a new 3D {{1}} before building any real {{2}}. By testing a lightweight {{3}}, they achieve higher {{4}} and impressive {{5}}. Such {{6}} designs are {{7}} enough for aerospace and can be {{8}} for each client.',
    answers: ['simulate', 'model', 'component', 'composite', 'durability', 'versatility', 'innovative', 'robust', 'customized'],
    translation: 'Các kỹ sư dùng phần mềm để mô phỏng áp lực lên mẫu 3D mới trước khi chế tạo bất kỳ thành phần thật nào. Bằng cách thử nghiệm vật liệu tổng hợp nhẹ, họ đạt được độ bền cao hơn và sự đa năng ấn tượng. Những thiết kế sáng tạo như vậy đủ mạnh mẽ cho ngành hàng không vũ trụ và có thể được tùy chỉnh cho từng khách hàng.'
  },
  {
    id: 'p-6B-2',
    clusterId: 'cluster-6B',
    title: 'Đổi mới công nghệ theo thời gian',
    text: '{{0}}, smart materials have been {{1}} tested in labs, not {{2}} for rockets. Researchers continue to {{3}} each {{4}} formula and {{5}} its internal structure. These tools will {{6}} {{7}} rapidly in the next decade.',
    answers: ['to date', 'extensively', 'exclusively', 'refine', 'novel', 'alter', 'undoubtedly', 'evolve'],
    translation: 'Cho đến nay, vật liệu thông minh đã được thử nghiệm chuyên sâu trong phòng thí nghiệm chứ không chỉ độc quyền cho tên lửa. Các nhà nghiên cứu tiếp tục tinh chế từng công thức mới lạ và thay đổi cấu trúc bên trong của nó. Những công cụ này không còn nghi ngờ gì nữa sẽ tiến hóa nhanh chóng trong thập kỷ tới.'
  }
];
