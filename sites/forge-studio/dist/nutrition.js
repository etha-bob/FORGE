(() => {
  'use strict';

  // Form & Fuel v2 estimates are per recipe serving. Ingredient quantities are grams.
  const recipes = [
    {"id": "pb-overnight", "name": "Peanut Butter Banana Overnight Oats", "type": "Breakfast", "calories": 693, "protein": 41, "carbs": 98, "fat": 18, "method": "Make-ahead", "minutes": 8, "ingredients": [["Rolled oats (dry)", 70], ["2% milk", 220], ["Plain nonfat Greek yogurt", 160], ["Banana (peeled)", 105], ["Blueberries", 60], ["Natural peanut butter", 15]], "steps": "1. Stir oats, milk and yogurt in a lidded jar. 2. Add peanut butter and berries; put banana on top before eating if you prefer. 3. Refrigerate overnight.", "storage": "Refrigerate 2–3 days; freeze extra oat portions without fresh fruit.", "notes": ""},
    {"id": "freezer-egg-wrap", "name": "Air-Fryer Potato & Egg Freezer Wrap", "type": "Breakfast", "calories": 698, "protein": 42, "carbs": 68, "fat": 29, "method": "Air fryer + batch", "minutes": 25, "ingredients": [["Whole-wheat tortilla", 75], ["Whole eggs (without shell)", 100], ["Liquid egg whites", 120], ["Potatoes (raw)", 145], ["Cheddar cheese", 23], ["Salsa", 40], ["Olive oil", 5], ["Mixed dried herbs/spices", 3]], "steps": "1. Dice potatoes; toss with oil and air-fry 190°C/375°F for 15–20 min until tender. 2. Scramble eggs and whites in a pan. 3. Fill tortilla with eggs, potato, cheese and salsa; wrap tightly. 4. Refrigerate or freeze. Reheat fully in microwave or air fryer until piping hot.", "storage": "Refrigerate 3–4 days or freeze up to 2 months. Reheat until hot throughout.", "notes": "Morning: reheat only, no cooking."},
    {"id": "berries-yogurt-jars", "name": "Blueberry Crunch Yogurt Jars", "type": "Breakfast", "calories": 708, "protein": 38, "carbs": 90, "fat": 22, "method": "Make-ahead", "minutes": 5, "ingredients": [["Plain nonfat Greek yogurt", 275], ["Granola", 75], ["Mixed berries", 130], ["Walnuts", 14], ["Honey", 17]], "steps": "1. Portion yogurt and berries into containers the night before. 2. Package granola and walnuts separately so they stay crunchy. 3. Add honey and crunchy toppings when you eat.", "storage": "Refrigerate yogurt/fruit up to 3 days; keep dry toppings separate.", "notes": ""},
    {"id": "cinnamon-oats", "name": "Apple-Cinnamon Overnight Oats", "type": "Breakfast", "calories": 703, "protein": 39, "carbs": 103, "fat": 19, "method": "Make-ahead", "minutes": 7, "ingredients": [["Rolled oats (dry)", 70], ["2% milk", 205], ["Plain nonfat Greek yogurt", 155], ["Apple (cored)", 130], ["Raisins", 22], ["Almonds", 17], ["Ground cinnamon", 2]], "steps": "1. Mix oats, milk and yogurt with cinnamon. 2. Chop apple and stir through with raisins. 3. Top with almonds; refrigerate overnight.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "classic-chicken-bowl", "name": "Slow-Cooker Chicken & Rice Bowl", "type": "Lunch", "calories": 788, "protein": 59, "carbs": 100, "fat": 16, "method": "Slow cooker + batch", "minutes": 20, "ingredients": [["Chicken breast (raw)", 185], ["Brown rice (dry)", 85], ["Black beans (canned, drained)", 90], ["Mixed vegetables (frozen)", 130], ["Olive oil", 7], ["Salsa", 40], ["Mixed dried herbs/spices", 3]], "steps": "1. Slow-cook seasoned chicken with a splash of water until its center reaches 74°C/165°F; shred. 2. Cook dry rice and steam frozen vegetables. 3. Portion with drained beans, salsa and measured oil.", "storage": "Cool promptly. Refrigerate up to 3–4 days; freeze later-week portions on prep day.", "notes": "Time excludes slow-cooker run (~3–5h depending on setting)."},
    {"id": "turkey-pasta-lunch", "name": "Turkey & Pesto Pasta Salad", "type": "Lunch", "calories": 799, "protein": 54, "carbs": 70, "fat": 35, "method": "Batch + stovetop", "minutes": 22, "ingredients": [["93% lean ground turkey (raw)", 180], ["Whole-wheat pasta (dry)", 85], ["Spinach (raw)", 55], ["Tomatoes (raw)", 90], ["Basil pesto", 22], ["Parmesan cheese", 14], ["Mixed dried herbs/spices", 3]], "steps": "1. Brown ground turkey to 74°C/165°F; cool. 2. Cook and drain pasta. 3. Toss with spinach, tomato, pesto and Parmesan. Eat chilled or warm.", "storage": "Refrigerate up to 3–4 days; freeze cooked turkey separately for later meals.", "notes": ""},
    {"id": "bbq-potato-chicken", "name": "Loaded Air-Fryer Chicken Potato", "type": "Lunch", "calories": 802, "protein": 72, "carbs": 75, "fat": 23, "method": "Air fryer", "minutes": 30, "ingredients": [["Chicken breast (raw)", 210], ["Potatoes (raw)", 355], ["Broccoli (raw or frozen)", 145], ["Plain nonfat Greek yogurt", 85], ["Cheddar cheese", 24], ["Olive oil", 8], ["Hot sauce", 14], ["Mixed dried herbs/spices", 3]], "steps": "1. Dice potatoes and air-fry with oil at 190°C/375°F for 20–25 min. 2. Cook chicken to 74°C/165°F and steam broccoli. 3. Split into bowls and add yogurt, cheese and hot sauce.", "storage": "Prepare components in advance; reheat chicken/potato thoroughly.", "notes": ""},
    {"id": "egg-apple-snack", "name": "Boiled Eggs, Apple & Almonds", "type": "Snack", "calories": 417, "protein": 21, "carbs": 44, "fat": 19, "method": "Make-ahead", "minutes": 6, "ingredients": [["Whole eggs (without shell)", 100], ["Apple (cored)", 135], ["Whole-grain bread", 45], ["Almonds", 15]], "steps": "1. Hard-boil eggs ahead of time and refrigerate in their shells. 2. Pack bread, apple and almonds separately.", "storage": "Hard-boiled eggs: refrigerate up to 1 week.", "notes": ""},
    {"id": "cottage-berry-snack", "name": "Cottage Cheese Berry Crunch", "type": "Snack", "calories": 408, "protein": 27, "carbs": 49, "fat": 10, "method": "Make-ahead", "minutes": 5, "ingredients": [["2% cottage cheese", 210], ["Mixed berries", 115], ["Granola", 35], ["Honey", 7]], "steps": "1. Portion cottage cheese and berries into a container. 2. Keep granola separate until eating.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "pb-apple-toast", "name": "Apple Peanut Butter Toast Box", "type": "Snack", "calories": 414, "protein": 16, "carbs": 56, "fat": 16, "method": "No-cook", "minutes": 4, "ingredients": [["Whole-grain bread", 60], ["Natural peanut butter", 23], ["Apple (cored)", 125], ["2% milk", 115]], "steps": "1. Measure peanut butter into a small container. 2. Pack bread and apple for an easy afternoon snack; serve milk cold.", "storage": "Keep milk refrigerated; other ingredients can be portioned ahead.", "notes": ""},
    {"id": "salmon-potatoes", "name": "Air-Fryer Salmon, Potatoes & Broccoli", "type": "Dinner", "calories": 833, "protein": 50, "carbs": 70, "fat": 39, "method": "Air fryer", "minutes": 32, "ingredients": [["Salmon fillet (raw)", 195], ["Potatoes (raw)", 340], ["Broccoli (raw or frozen)", 145], ["Olive oil", 12], ["Lemon/lime juice", 13], ["Mixed dried herbs/spices", 3]], "steps": "1. Cube potatoes; toss with half the oil and air-fry 190°C/375°F for 18–22 min, shaking halfway. 2. Season salmon and air-fry at 190°C/375°F about 8–12 min until cooked through (63°C/145°F). 3. Steam broccoli and add lemon.", "storage": "Best fresh; refrigerate cooked leftovers up to 3–4 days.", "notes": ""},
    {"id": "turkey-chili", "name": "Turkey Chili Over Rice", "type": "Dinner", "calories": 849, "protein": 50, "carbs": 92, "fat": 32, "method": "Batch + stovetop", "minutes": 35, "ingredients": [["93% lean ground turkey (raw)", 175], ["Black beans (canned, drained)", 110], ["Canned diced tomatoes (drained with juices)", 135], ["Bell peppers (raw)", 75], ["Onion (raw)", 60], ["Rice (dry)", 60], ["Avocado flesh", 50], ["Olive oil", 5], ["Mixed dried herbs/spices", 3]], "steps": "1. Brown turkey thoroughly in a pot. 2. Add beans, tomatoes, peppers, onion and chili spices; simmer 20 min. 3. Serve over cooked rice with avocado.", "storage": "Makes an excellent batch. Refrigerate up to 3–4 days, or freeze.", "notes": ""},
    {"id": "beef-stirfry", "name": "Beef Stir-Fry Rice Bowl", "type": "Dinner", "calories": 835, "protein": 54, "carbs": 98, "fat": 24, "method": "Stovetop", "minutes": 25, "ingredients": [["Lean sirloin steak (raw)", 180], ["Rice (dry)", 85], ["Mixed vegetables (frozen)", 195], ["Olive oil", 9], ["Lower-sodium soy sauce", 17], ["Kiwi (peeled)", 55], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook dry rice. 2. Sear sliced steak in half the oil, then sauté vegetables with remaining oil. 3. Toss with soy sauce, serve over rice and have kiwi on the side.", "storage": "Refrigerate up to 3–4 days.", "notes": ""},
    {"id": "air-chicken-potatoes", "name": "Air-Fryer Garlic Chicken & Potatoes", "type": "Dinner", "calories": 835, "protein": 57, "carbs": 76, "fat": 34, "method": "Air fryer", "minutes": 35, "ingredients": [["Boneless skinless chicken thigh (raw)", 230], ["Potatoes (raw)", 325], ["Carrots (raw)", 165], ["Olive oil", 12], ["Plain nonfat Greek yogurt", 75], ["Lemon/lime juice", 14], ["Mixed dried herbs/spices", 3]], "steps": "1. Toss cut potatoes and carrots with oil and spices; air-fry 190°C/375°F for 18 min. 2. Add seasoned chicken pieces in batches, cook to 74°C/165°F. 3. Serve with lemon yogurt sauce.", "storage": "Refrigerate cooked chicken and vegetables up to 3–4 days.", "notes": ""},
    {"id": "turkey-burgers", "name": "Air-Fryer Turkey Burgers & Wedges", "type": "Dinner", "calories": 836, "protein": 56, "carbs": 83, "fat": 31, "method": "Air fryer", "minutes": 30, "ingredients": [["93% lean ground turkey (raw)", 195], ["Whole-grain bread", 75], ["Potatoes (raw)", 235], ["Romaine or mixed lettuce", 45], ["Tomatoes (raw)", 75], ["Olive oil", 8], ["Plain nonfat Greek yogurt", 50], ["Mixed dried herbs/spices", 3]], "steps": "1. Form ground turkey into patties; air-fry at 190°C/375°F until center reaches 74°C/165°F. 2. Air-fry oiled potato wedges 18–22 min. 3. Assemble sandwich with lettuce, tomato and yogurt sauce.", "storage": "Patties freeze well before cooking; thaw in the fridge.", "notes": ""},
    {"id": "shrimp-fried-rice", "name": "Easy Shrimp Fried Rice", "type": "Dinner", "calories": 830, "protein": 73, "carbs": 89, "fat": 20, "method": "Stovetop", "minutes": 20, "ingredients": [["Peeled shrimp (raw)", 195], ["Rice (dry)", 80], ["Peas (frozen)", 95], ["Carrots (raw)", 90], ["Whole eggs (without shell)", 100], ["Sesame oil", 8], ["Lower-sodium soy sauce", 19], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook rice ahead and chill promptly. 2. Scramble egg, then sauté shrimp and vegetables. 3. Add rice, sesame oil and soy sauce; heat everything until piping hot.", "storage": "Cooked rice must be refrigerated promptly; use within 1 day or freeze immediately for later.", "notes": ""},
    {"id": "med-yogurt-bowl", "name": "Greek Yogurt, Berry & Granola Pots", "type": "Breakfast", "calories": 707, "protein": 38, "carbs": 89, "fat": 22, "method": "Make-ahead", "minutes": 5, "ingredients": [["Plain nonfat Greek yogurt", 270], ["Granola", 75], ["Mixed berries", 115], ["Walnuts", 15], ["Honey", 18]], "steps": "1. Put yogurt and berries into a lidded bowl the evening before. 2. Put granola and walnuts in a separate small container. 3. Combine and add honey at breakfast.", "storage": "Refrigerate yogurt/berries up to 3 days.", "notes": ""},
    {"id": "bircher", "name": "Apple Bircher Muesli", "type": "Breakfast", "calories": 697, "protein": 39, "carbs": 100, "fat": 19, "method": "Make-ahead", "minutes": 8, "ingredients": [["Rolled oats (dry)", 70], ["2% milk", 170], ["Plain nonfat Greek yogurt", 175], ["Apple (cored)", 135], ["Raisins", 21], ["Walnuts", 15], ["Ground cinnamon", 2]], "steps": "1. Mix oats, milk and yogurt with grated apple. 2. Add raisins, cover and refrigerate overnight. 3. Top with walnuts before eating.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "med-egg-muffin", "name": "Egg & Feta Muffin Breakfast Box", "type": "Breakfast", "calories": 692, "protein": 44, "carbs": 68, "fat": 27, "method": "Air fryer + batch", "minutes": 30, "ingredients": [["Whole eggs (without shell)", 100], ["Liquid egg whites", 140], ["Spinach (raw)", 65], ["Feta cheese", 35], ["Potatoes (raw)", 220], ["Whole-grain bread", 50], ["Olive oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Whisk eggs and whites with spinach and feta. 2. Pour into silicone muffin cups; air-fry at 160°C/320°F about 12–15 min to 74°C/165°F. 3. Air-fry diced potatoes; pack with toast. 4. Refrigerate and simply reheat in the morning.", "storage": "Refrigerate 3–4 days or freeze the egg muffins.", "notes": ""},
    {"id": "med-chia-pots", "name": "Honey-Banana Chia Yogurt Pots", "type": "Breakfast", "calories": 705, "protein": 37, "carbs": 97, "fat": 20, "method": "Make-ahead", "minutes": 7, "ingredients": [["Plain nonfat Greek yogurt", 215], ["2% milk", 160], ["Chia seeds", 23], ["Granola", 55], ["Banana (peeled)", 105], ["Honey", 15]], "steps": "1. Mix milk, chia and yogurt; divide into jars. 2. Refrigerate at least 4 hours or overnight. 3. Pack granola separately; add banana before eating.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "med-turkey-couscous", "name": "Mediterranean Turkey Couscous Bowl", "type": "Lunch", "calories": 797, "protein": 51, "carbs": 70, "fat": 34, "method": "Air fryer + batch", "minutes": 25, "ingredients": [["93% lean ground turkey (raw)", 180], ["Couscous (dry)", 75], ["Cucumber (raw)", 95], ["Tomatoes (raw)", 95], ["Feta cheese", 24], ["Tzatziki", 50], ["Olive oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Form turkey into small meatballs with dried herbs and cook to 74°C/165°F (air fryer or skillet). 2. Hydrate couscous following packet directions. 3. Add chopped vegetables, feta, tzatziki and oil.", "storage": "Keep cold toppings separate; refrigerate cooked components 3–4 days, freezing later portions.", "notes": ""},
    {"id": "lemon-chicken-orzo", "name": "Lemon Chicken Orzo Salad", "type": "Lunch", "calories": 808, "protein": 63, "carbs": 81, "fat": 25, "method": "Air fryer + batch", "minutes": 25, "ingredients": [["Chicken breast (raw)", 195], ["Orzo (dry)", 95], ["Spinach (raw)", 70], ["Tomatoes (raw)", 105], ["Feta cheese", 35], ["Olive oil", 10], ["Lemon/lime juice", 17], ["Mixed dried herbs/spices", 3]], "steps": "1. Air-fry or pan-cook chicken to 74°C/165°F. 2. Boil orzo and cool. 3. Toss with spinach, tomato, feta, oil and lemon.", "storage": "Refrigerate up to 3–4 days; freeze extra cooked chicken.", "notes": ""},
    {"id": "chickpea-tuna-pita", "name": "Tuna Chickpea Pita", "type": "Lunch", "calories": 799, "protein": 67, "carbs": 98, "fat": 15, "method": "No-cook", "minutes": 10, "ingredients": [["Canned tuna (drained)", 150], ["Chickpeas (canned, drained)", 140], ["Whole-wheat pita", 100], ["Cucumber (raw)", 90], ["Tomatoes (raw)", 90], ["Plain nonfat Greek yogurt", 90], ["Olive oil", 8], ["Mixed dried herbs/spices", 3]], "steps": "1. Drain tuna and chickpeas. 2. Mix with diced vegetables and yogurt; season with lemon and pepper. 3. Stuff into pita, drizzle oil.", "storage": "Pack filling cold and assemble right before eating; use within 1–2 days.", "notes": ""},
    {"id": "pineapple-cottage", "name": "Cottage Cheese & Pineapple Box", "type": "Snack", "calories": 412, "protein": 26, "carbs": 50, "fat": 12, "method": "Make-ahead", "minutes": 4, "ingredients": [["2% cottage cheese", 200], ["Pineapple (edible portion)", 135], ["Rice cakes", 22], ["Dark chocolate", 16]], "steps": "1. Portion cottage cheese and pineapple together. 2. Keep rice cakes and dark chocolate separately.", "storage": "Refrigerate dairy and fruit up to 3 days.", "notes": ""},
    {"id": "med-skyr-snack", "name": "Skyr, Nuts & Dried Fruit", "type": "Snack", "calories": 407, "protein": 31, "carbs": 39, "fat": 17, "method": "No-cook", "minutes": 3, "ingredients": [["Plain skyr", 215], ["Mixed nuts", 30], ["Raisins", 30]], "steps": "1. Pack skyr chilled. 2. Portion nuts and raisins into a separate container.", "storage": "Keep skyr refrigerated.", "notes": ""},
    {"id": "hummus-egg-pita", "name": "Hummus, Eggs & Pita Snack", "type": "Snack", "calories": 418, "protein": 23, "carbs": 45, "fat": 17, "method": "Make-ahead", "minutes": 7, "ingredients": [["Whole eggs (without shell)", 100], ["Hummus", 65], ["Whole-wheat pita", 50], ["Carrots (raw)", 85]], "steps": "1. Boil eggs ahead. 2. Pack hummus, pita and carrot sticks with peeled eggs.", "storage": "Keep refrigerated; hard-boiled eggs last up to one week in shell.", "notes": ""},
    {"id": "garlic-shrimp-pasta", "name": "Garlic Shrimp Pasta", "type": "Dinner", "calories": 827, "protein": 81, "carbs": 82, "fat": 23, "method": "Stovetop", "minutes": 20, "ingredients": [["Peeled shrimp (raw)", 235], ["Whole-wheat pasta (dry)", 100], ["Spinach (raw)", 75], ["Tomatoes (raw)", 130], ["Olive oil", 12], ["Parmesan cheese", 21], ["Mixed dried herbs/spices", 3]], "steps": "1. Boil dry pasta. 2. Sauté shrimp in olive oil until opaque and cooked through, then wilt spinach and tomatoes. 3. Toss with pasta and Parmesan.", "storage": "Best fresh; refrigerate any leftovers promptly.", "notes": ""},
    {"id": "chicken-shawarma", "name": "Air-Fryer Chicken Shawarma Bowl", "type": "Dinner", "calories": 834, "protein": 50, "carbs": 81, "fat": 34, "method": "Air fryer", "minutes": 30, "ingredients": [["Boneless skinless chicken thigh (raw)", 205], ["Rice (dry)", 80], ["Cucumber (raw)", 85], ["Tomatoes (raw)", 95], ["Tzatziki", 65], ["Hummus", 40], ["Olive oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Toss chicken with cumin, paprika and garlic, then air-fry 190°C/375°F to 74°C/165°F. 2. Cook rice. 3. Build bowls with chopped vegetables, tzatziki and hummus.", "storage": "Keep sauces and vegetables separate; refrigerate cooked chicken/rice up to 3–4 days.", "notes": ""},
    {"id": "cod-sweetpotato", "name": "Air-Fryer Cod & Sweet Potato", "type": "Dinner", "calories": 834, "protein": 65, "carbs": 104, "fat": 18, "method": "Air fryer", "minutes": 30, "ingredients": [["Cod fillet (raw)", 270], ["Sweet potatoes (raw)", 380], ["Peas (frozen)", 175], ["Olive oil", 15], ["Lemon/lime juice", 19], ["Mixed dried herbs/spices", 3]], "steps": "1. Cube sweet potato, toss in oil and air-fry at 190°C/375°F 18–24 min. 2. Air-fry seasoned cod 8–12 min to 63°C/145°F. 3. Microwave peas and add lemon.", "storage": "Best fresh.", "notes": ""},
    {"id": "greek-meatballs", "name": "Greek Turkey Meatballs & Rice", "type": "Dinner", "calories": 843, "protein": 52, "carbs": 76, "fat": 36, "method": "Air fryer + batch", "minutes": 26, "ingredients": [["93% lean ground turkey (raw)", 205], ["Rice (dry)", 80], ["Tomatoes (raw)", 100], ["Cucumber (raw)", 80], ["Feta cheese", 22], ["Tzatziki", 60], ["Olive oil", 6], ["Mixed dried herbs/spices", 3]], "steps": "1. Shape seasoned turkey into meatballs; air-fry 190°C/375°F to 74°C/165°F. 2. Cook rice. 3. Serve with chopped salad, feta and tzatziki.", "storage": "Meatballs freeze well. Refrigerate cooked leftovers up to 3–4 days.", "notes": ""},
    {"id": "air-chicken-pita", "name": "Air-Fryer Lemon Chicken Pitas", "type": "Dinner", "calories": 842, "protein": 71, "carbs": 77, "fat": 27, "method": "Air fryer", "minutes": 24, "ingredients": [["Chicken breast (raw)", 230], ["Whole-wheat pita", 115], ["Romaine or mixed lettuce", 85], ["Tomatoes (raw)", 120], ["Feta cheese", 35], ["Tzatziki", 70], ["Olive oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Season and air-fry chicken to 74°C/165°F. 2. Warm pita briefly. 3. Fill with chicken, vegetables, feta and tzatziki.", "storage": "Prepare filling ahead; assemble pita when ready.", "notes": ""},
    {"id": "salmon-couscous", "name": "Herb Salmon & Couscous", "type": "Dinner", "calories": 844, "protein": 51, "carbs": 79, "fat": 34, "method": "Air fryer", "minutes": 24, "ingredients": [["Salmon fillet (raw)", 185], ["Couscous (dry)", 90], ["Zucchini (raw)", 130], ["Tomatoes (raw)", 95], ["Olive oil", 8], ["Lemon/lime juice", 14], ["Mixed dried herbs/spices", 3]], "steps": "1. Air-fry salmon until cooked through (63°C/145°F). 2. Prepare couscous with hot water. 3. Sauté or air-fry chopped zucchini/tomato, add olive oil and lemon.", "storage": "Best fresh.", "notes": ""},
    {"id": "mex-burrito", "name": "Freezer Breakfast Burritos", "type": "Breakfast", "calories": 686, "protein": 39, "carbs": 75, "fat": 26, "method": "Air fryer + batch", "minutes": 30, "ingredients": [["Whole-wheat tortilla", 65], ["Whole eggs (without shell)", 100], ["Liquid egg whites", 95], ["Potatoes (raw)", 140], ["Cheddar cheese", 21], ["Salsa", 40], ["Olive oil", 4], ["Orange (peeled)", 110], ["Mixed dried herbs/spices", 3]], "steps": "1. Air-fry diced potatoes and scramble eggs/whites. 2. Combine with cheese and salsa in tortilla; roll tightly. 3. Chill or freeze individually. 4. Reheat until piping hot; eat orange on the side.", "storage": "Refrigerate up to 3–4 days or freeze. No morning cooking required.", "notes": ""},
    {"id": "banana-baked-oats", "name": "Banana Peanut Butter Baked Oat Squares", "type": "Breakfast", "calories": 697, "protein": 41, "carbs": 88, "fat": 23, "method": "Make-ahead + oven", "minutes": 35, "ingredients": [["Rolled oats (dry)", 70], ["2% milk", 145], ["Whole eggs (without shell)", 50], ["Banana (peeled)", 110], ["Natural peanut butter", 19], ["Plain nonfat Greek yogurt", 115], ["Baking powder", 3]], "steps": "1. Mash banana, then stir in oats, milk, egg, peanut butter and baking powder. 2. Bake in lined small dish 175°C/350°F about 25–30 min until set. 3. Chill and portion; serve with yogurt.", "storage": "Refrigerate 3–4 days or freeze individual squares.", "notes": ""},
    {"id": "mex-cottage-oats", "name": "Cinnamon Cottage Cheese Overnight Oats", "type": "Breakfast", "calories": 700, "protein": 43, "carbs": 90, "fat": 21, "method": "Make-ahead", "minutes": 8, "ingredients": [["Rolled oats (dry)", 65], ["2% milk", 150], ["2% cottage cheese", 205], ["Apple (cored)", 130], ["Maple syrup", 15], ["Almonds", 16], ["Ground cinnamon", 2]], "steps": "1. Stir oats, milk, cottage cheese and cinnamon. 2. Add chopped apple and maple syrup. 3. Refrigerate overnight and top with almonds.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "mex-egg-muffin", "name": "Salsa Egg Muffin Meal-Prep Box", "type": "Breakfast", "calories": 704, "protein": 45, "carbs": 67, "fat": 28, "method": "Air fryer + batch", "minutes": 32, "ingredients": [["Whole eggs (without shell)", 100], ["Liquid egg whites", 150], ["Cheddar cheese", 22], ["Bell peppers (raw)", 80], ["Potatoes (raw)", 175], ["Whole-grain bread", 55], ["Salsa", 45], ["Olive oil", 8], ["Mixed dried herbs/spices", 3]], "steps": "1. Whisk eggs, whites, cheese and chopped pepper. 2. Air-fry in silicone cups 160°C/320°F for 12–15 min to 74°C/165°F. 3. Air-fry potato cubes with oil; pack with bread and salsa.", "storage": "Refrigerate 3–4 days; freeze muffins as needed.", "notes": ""},
    {"id": "beef-burrito-bowl", "name": "Lean Beef Burrito Bowl", "type": "Lunch", "calories": 811, "protein": 53, "carbs": 98, "fat": 22, "method": "Batch + stovetop", "minutes": 25, "ingredients": [["95% lean ground beef (raw)", 180], ["Brown rice (dry)", 80], ["Pinto beans (canned, drained)", 90], ["Bell peppers (raw)", 75], ["Onion (raw)", 55], ["Avocado flesh", 40], ["Olive oil", 4], ["Salsa", 45], ["Mixed dried herbs/spices", 3]], "steps": "1. Brown beef with taco spices to 71°C/160°F. 2. Cook rice, soften peppers/onion and drain beans. 3. Assemble with salsa and diced avocado.", "storage": "Refrigerate cooked ingredients 3–4 days or freeze later meals; add fresh avocado on serving day.", "notes": ""},
    {"id": "pulled-pork-rice", "name": "Slow-Cooker Salsa Pork Rice Bowls", "type": "Lunch", "calories": 801, "protein": 62, "carbs": 105, "fat": 16, "method": "Slow cooker + batch", "minutes": 20, "ingredients": [["Pork tenderloin (raw)", 180], ["Rice (dry)", 80], ["Black beans (canned, drained)", 105], ["Sweetcorn (frozen)", 70], ["Salsa", 60], ["Plain nonfat Greek yogurt", 50], ["Olive oil", 6], ["Mixed dried herbs/spices", 3]], "steps": "1. Slow-cook pork with salsa and spices until fully cooked and tender; shred. 2. Cook rice, warm beans and corn. 3. Portion and top with yogurt sauce.", "storage": "Time excludes slow-cooker run. Freeze later-week lunches promptly.", "notes": ""},
    {"id": "buffalo-chicken-wrap", "name": "Air-Fryer Buffalo Chicken Wrap", "type": "Lunch", "calories": 797, "protein": 79, "carbs": 59, "fat": 26, "method": "Air fryer", "minutes": 22, "ingredients": [["Chicken breast (raw)", 230], ["Whole-wheat tortilla", 95], ["Romaine or mixed lettuce", 80], ["Tomatoes (raw)", 95], ["Plain nonfat Greek yogurt", 90], ["Cheddar cheese", 35], ["Hot sauce", 24], ["Mixed dried herbs/spices", 3]], "steps": "1. Season and air-fry chicken to 74°C/165°F, then slice. 2. Mix yogurt with hot sauce. 3. Roll with lettuce, tomato and cheese in tortilla.", "storage": "Keep filling refrigerated; wrap on the day to avoid sogginess.", "notes": ""},
    {"id": "berry-protein-smoothie", "name": "Night-Before Peanut Butter Berry Smoothie", "type": "Snack", "calories": 415, "protein": 29, "carbs": 49, "fat": 14, "method": "Make-ahead", "minutes": 5, "ingredients": [["Plain nonfat Greek yogurt", 170], ["2% milk", 150], ["Banana (peeled)", 85], ["Natural peanut butter", 19], ["Mixed berries", 90], ["Spinach (raw)", 30]], "steps": "1. Blend all ingredients in the evening. 2. Refrigerate in a sealed bottle and shake thoroughly before drinking.", "storage": "Best within 24 hours, kept refrigerated.", "notes": ""},
    {"id": "mango-yogurt", "name": "Mango Yogurt & Almond Cup", "type": "Snack", "calories": 418, "protein": 29, "carbs": 44, "fat": 16, "method": "Make-ahead", "minutes": 5, "ingredients": [["Plain nonfat Greek yogurt", 220], ["Mango (edible portion)", 125], ["Almonds", 30], ["Honey", 13]], "steps": "1. Portion yogurt and mango into a container. 2. Pack almonds separately; add honey just before eating.", "storage": "Refrigerate fruit/yogurt up to 3 days.", "notes": ""},
    {"id": "mex-egg-crackers", "name": "Eggs, Rice Cakes & Avocado", "type": "Snack", "calories": 408, "protein": 17, "carbs": 43, "fat": 19, "method": "Make-ahead", "minutes": 5, "ingredients": [["Whole eggs (without shell)", 100], ["Rice cakes", 30], ["Avocado flesh", 60], ["Salsa", 35], ["Orange (peeled)", 90]], "steps": "1. Boil eggs in advance. 2. Pack rice cakes, avocado and salsa separately; add orange.", "storage": "Keep eggs cold; cut avocado on the day if possible.", "notes": ""},
    {"id": "pork-quinoa", "name": "Air-Fryer Pork Tenderloin & Quinoa", "type": "Dinner", "calories": 836, "protein": 66, "carbs": 89, "fat": 25, "method": "Air fryer", "minutes": 30, "ingredients": [["Pork tenderloin (raw)", 235], ["Quinoa (dry)", 85], ["Carrots (raw)", 180], ["Olive oil", 10], ["Apple (cored)", 115], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook quinoa. 2. Air-fry seasoned pork medallions at 190°C/375°F to 63°C/145°F, rest 3 min. 3. Air-fry oiled carrots until tender; serve with apple.", "storage": "Refrigerate 3–4 days.", "notes": ""},
    {"id": "turkey-spaghetti", "name": "Turkey Meatball Spaghetti", "type": "Dinner", "calories": 850, "protein": 59, "carbs": 75, "fat": 36, "method": "Air fryer + stovetop", "minutes": 28, "ingredients": [["93% lean ground turkey (raw)", 200], ["Whole-wheat pasta (dry)", 80], ["Marinara sauce", 140], ["Zucchini (raw)", 110], ["Olive oil", 6], ["Parmesan cheese", 17], ["Mixed dried herbs/spices", 3]], "steps": "1. Shape turkey meatballs and air-fry at 190°C/375°F to 74°C/165°F. 2. Cook dry pasta and warm marinara with chopped zucchini. 3. Toss together and sprinkle Parmesan.", "storage": "Cook extra meatballs and freeze promptly; pasta best made fresh.", "notes": ""},
    {"id": "baja-fish-tacos", "name": "Air-Fryer Baja Fish Tacos", "type": "Dinner", "calories": 834, "protein": 66, "carbs": 98, "fat": 23, "method": "Air fryer", "minutes": 25, "ingredients": [["Cod fillet (raw)", 235], ["Corn tortillas", 100], ["Black beans (canned, drained)", 140], ["Avocado flesh", 50], ["Mango (edible portion)", 90], ["Shredded cabbage", 100], ["Olive oil", 9], ["Plain nonfat Greek yogurt", 40], ["Mixed dried herbs/spices", 3]], "steps": "1. Air-fry seasoned cod to 63°C/145°F. 2. Toss cabbage with mango and yogurt. 3. Warm tortillas and fill with fish, slaw and avocado; serve beans alongside.", "storage": "Best assembled fresh.", "notes": ""},
    {"id": "beef-fajitas", "name": "Simple Beef Fajita Rice Bowls", "type": "Dinner", "calories": 835, "protein": 50, "carbs": 91, "fat": 29, "method": "Stovetop", "minutes": 25, "ingredients": [["Lean sirloin steak (raw)", 180], ["Rice (dry)", 85], ["Bell peppers (raw)", 120], ["Onion (raw)", 85], ["Avocado flesh", 45], ["Olive oil", 8], ["Salsa", 50], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook rice. 2. Sear sliced steak and vegetables with taco seasoning in oil. 3. Top with avocado and salsa.", "storage": "Refrigerate up to 3–4 days.", "notes": ""},
    {"id": "chicken-quesadilla", "name": "Air-Fryer Chicken Quesadilla", "type": "Dinner", "calories": 832, "protein": 72, "carbs": 66, "fat": 31, "method": "Air fryer", "minutes": 25, "ingredients": [["Chicken breast (raw)", 185], ["Whole-wheat tortilla", 105], ["Cheddar cheese", 50], ["Bell peppers (raw)", 90], ["Salsa", 55], ["Plain nonfat Greek yogurt", 70], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook chicken to 74°C/165°F and chop with peppers. 2. Stuff tortillas with chicken and cheese; air-fry 180°C/355°F for 6–8 min until crisp. 3. Serve with salsa and yogurt.", "storage": "Reheat leftovers until piping hot.", "notes": ""},
    {"id": "shrimp-taco-rice", "name": "Chili-Lime Shrimp Rice Bowls", "type": "Dinner", "calories": 835, "protein": 66, "carbs": 109, "fat": 17, "method": "Air fryer", "minutes": 22, "ingredients": [["Peeled shrimp (raw)", 200], ["Rice (dry)", 80], ["Black beans (canned, drained)", 100], ["Sweetcorn (frozen)", 90], ["Avocado flesh", 40], ["Olive oil", 8], ["Salsa", 50], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook rice, drain beans and warm corn. 2. Toss shrimp with chili, lime and oil; air-fry 190°C/375°F until opaque. 3. Add avocado and salsa.", "storage": "Best fresh; refrigerate leftovers promptly.", "notes": ""},
    {"id": "chia-berry-pudding", "name": "Berry Chia Overnight Pudding", "type": "Breakfast", "calories": 683, "protein": 44, "carbs": 80, "fat": 23, "method": "Make-ahead", "minutes": 7, "ingredients": [["Chia seeds", 25], ["2% milk", 190], ["Plain nonfat Greek yogurt", 225], ["Rolled oats (dry)", 40], ["Mixed berries", 110], ["Honey", 12], ["Almonds", 15]], "steps": "1. Whisk chia, milk, yogurt and oats in a jar. 2. Refrigerate at least 4 hours or overnight. 3. Top with berries and almonds before eating.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "spinach-cheddar-muffin", "name": "Spinach Cheddar Egg Muffin Box", "type": "Breakfast", "calories": 711, "protein": 53, "carbs": 73, "fat": 23, "method": "Air fryer + batch", "minutes": 22, "ingredients": [["Whole eggs (without shell)", 100], ["Liquid egg whites", 170], ["Cheddar cheese", 35], ["Spinach (raw)", 75], ["Whole-wheat bagel", 100], ["Orange (peeled)", 130]], "steps": "1. Whisk eggs and whites with spinach and cheese. 2. Air-fry in silicone muffin cups at 160°C/320°F for 12–15 min to 74°C/165°F. 3. Refrigerate with bagel packed separately; reheat or eat cold.", "storage": "Refrigerate muffins 3–4 days or freeze; bagel can be toasted ahead.", "notes": ""},
    {"id": "berry-oat-jar", "name": "Strawberry Almond Overnight Oats", "type": "Breakfast", "calories": 705, "protein": 42, "carbs": 92, "fat": 21, "method": "Make-ahead", "minutes": 7, "ingredients": [["Rolled oats (dry)", 70], ["2% milk", 215], ["Plain nonfat Greek yogurt", 170], ["Strawberries", 160], ["Almonds", 22], ["Maple syrup", 18]], "steps": "1. Mix oats, milk and yogurt. 2. Top with strawberries, almonds and maple. 3. Cover and refrigerate overnight.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "cottage-breakfast-box", "name": "Cottage Cheese, Toast & Berry Box", "type": "Breakfast", "calories": 704, "protein": 47, "carbs": 71, "fat": 26, "method": "Make-ahead", "minutes": 6, "ingredients": [["2% cottage cheese", 215], ["Whole-grain bread", 80], ["Whole eggs (without shell)", 100], ["Mixed berries", 105], ["Honey", 13], ["Walnuts", 13]], "steps": "1. Boil eggs in a batch. 2. Assemble cottage cheese, berries and honey in a container. 3. Pack toast/bread and walnuts separately.", "storage": "Refrigerate dairy and eggs; assemble 2–3 days ahead.", "notes": ""},
    {"id": "sesame-chicken-soba", "name": "Sesame Chicken Soba Bowl", "type": "Lunch", "calories": 802, "protein": 67, "carbs": 87, "fat": 21, "method": "Air fryer + batch", "minutes": 25, "ingredients": [["Chicken breast (raw)", 185], ["Soba noodles (dry)", 85], ["Broccoli (raw or frozen)", 135], ["Shelled edamame (thawed)", 90], ["Sesame oil", 10], ["Teriyaki sauce", 35], ["Mixed dried herbs/spices", 3]], "steps": "1. Air-fry chicken to 74°C/165°F and slice. 2. Boil noodles and steam broccoli/edamame. 3. Toss everything with sesame oil and teriyaki sauce.", "storage": "Refrigerate cooked components 3–4 days, freezing later-week portions.", "notes": ""},
    {"id": "teriyaki-salmon-rice", "name": "Teriyaki Salmon Rice Bowl", "type": "Lunch", "calories": 794, "protein": 46, "carbs": 83, "fat": 29, "method": "Air fryer", "minutes": 25, "ingredients": [["Salmon fillet (raw)", 150], ["Rice (dry)", 75], ["Shelled edamame (thawed)", 75], ["Carrots (raw)", 80], ["Teriyaki sauce", 35], ["Sesame oil", 5], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook rice. 2. Air-fry salmon at 190°C/375°F until cooked through (63°C/145°F). 3. Steam edamame and carrots; toss with teriyaki and measured sesame oil.", "storage": "Prefer fresh salmon; freeze uncooked portions and thaw in fridge before use.", "notes": ""},
    {"id": "ginger-turkey-rice", "name": "Ginger Turkey Rice Prep Bowl", "type": "Lunch", "calories": 807, "protein": 47, "carbs": 90, "fat": 29, "method": "Batch + stovetop", "minutes": 22, "ingredients": [["93% lean ground turkey (raw)", 185], ["Rice (dry)", 80], ["Broccoli (raw or frozen)", 110], ["Carrots (raw)", 80], ["Lower-sodium soy sauce", 18], ["Sesame oil", 9], ["Honey", 11], ["Mixed dried herbs/spices", 3]], "steps": "1. Brown turkey to 74°C/165°F with ginger and garlic. 2. Cook rice and steam broccoli/carrot. 3. Mix honey, soy and oil into a quick sauce.", "storage": "Refrigerate 3–4 days or freeze later portions.", "notes": ""},
    {"id": "skyr-apple-nuts", "name": "Skyr, Apple & Mixed Nuts", "type": "Snack", "calories": 426, "protein": 28, "carbs": 36, "fat": 21, "method": "No-cook", "minutes": 3, "ingredients": [["Plain skyr", 185], ["Apple (cored)", 130], ["Mixed nuts", 30], ["Dark chocolate", 10]], "steps": "1. Portion skyr in a container. 2. Keep apple, nuts and dark chocolate separate.", "storage": "Keep skyr refrigerated.", "notes": ""},
    {"id": "banana-chocolate-milk", "name": "Chocolate Banana Yogurt Shake", "type": "Snack", "calories": 414, "protein": 31, "carbs": 50, "fat": 14, "method": "Make-ahead", "minutes": 5, "ingredients": [["2% milk", 215], ["Plain nonfat Greek yogurt", 165], ["Banana (peeled)", 110], ["Unsweetened cocoa powder", 10], ["Natural peanut butter", 15]], "steps": "1. Blend all ingredients the evening before. 2. Refrigerate immediately and shake before drinking.", "storage": "Use within 24 hours, refrigerated.", "notes": ""},
    {"id": "turkey-snack-wrap", "name": "Turkey Snack Wrap & Fruit", "type": "Snack", "calories": 409, "protein": 28, "carbs": 44, "fat": 14, "method": "Batch + no-cook", "minutes": 8, "ingredients": [["93% lean ground turkey (raw)", 100], ["Whole-wheat tortilla", 50], ["Plain nonfat Greek yogurt", 40], ["Romaine or mixed lettuce", 35], ["Apple (cored)", 115]], "steps": "1. Cook ground turkey in advance to 74°C/165°F and cool. 2. Roll into tortilla with yogurt and lettuce; pack apple on the side.", "storage": "Keep refrigerated and consume within 1–2 days after wrapping.", "notes": ""},
    {"id": "beef-broccoli", "name": "Beef & Broccoli Rice Bowl", "type": "Dinner", "calories": 834, "protein": 56, "carbs": 98, "fat": 24, "method": "Stovetop", "minutes": 23, "ingredients": [["Lean sirloin steak (raw)", 190], ["Rice (dry)", 85], ["Broccoli (raw or frozen)", 190], ["Olive oil", 9], ["Lower-sodium soy sauce", 25], ["Pineapple (edible portion)", 110], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook rice. 2. Sear thinly sliced beef in oil, add broccoli and soy sauce. 3. Serve over rice with pineapple on the side.", "storage": "Refrigerate 3–4 days.", "notes": ""},
    {"id": "air-thighs", "name": "Air-Fryer Chicken Thighs & Potatoes", "type": "Dinner", "calories": 836, "protein": 54, "carbs": 78, "fat": 35, "method": "Air fryer", "minutes": 35, "ingredients": [["Boneless skinless chicken thigh (raw)", 240], ["Potatoes (raw)", 330], ["Zucchini (raw)", 135], ["Bell peppers (raw)", 110], ["Olive oil", 12], ["Kiwi (peeled)", 65], ["Mixed dried herbs/spices", 3]], "steps": "1. Dice potatoes and toss with oil; air-fry 190°C/375°F for 20 min. 2. Season chicken and vegetables, cook in batches until chicken reaches 74°C/165°F. 3. Serve with kiwi.", "storage": "Refrigerate cooked leftovers up to 3–4 days.", "notes": ""},
    {"id": "shrimp-lentil-curry", "name": "Easy Shrimp & Lentil Curry", "type": "Dinner", "calories": 833, "protein": 70, "carbs": 99, "fat": 19, "method": "Stovetop", "minutes": 23, "ingredients": [["Peeled shrimp (raw)", 200], ["Lentils (cooked, drained)", 135], ["Light coconut milk", 130], ["Rice (dry)", 75], ["Spinach (raw)", 75], ["Canned diced tomatoes (drained with juices)", 100], ["Olive oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook rice. 2. Heat lentils, coconut milk, tomatoes, spinach and curry spices in a saucepan. 3. Add shrimp and cook until opaque; serve over rice.", "storage": "Refrigerate promptly; freeze portions if not eating within 3 days.", "notes": ""},
    {"id": "tofu-sesame", "name": "Crispy Air-Fryer Tofu Rice Bowl", "type": "Dinner", "calories": 838, "protein": 51, "carbs": 94, "fat": 32, "method": "Air fryer", "minutes": 25, "ingredients": [["Firm tofu (drained)", 200], ["Rice (dry)", 80], ["Shelled edamame (thawed)", 90], ["Broccoli (raw or frozen)", 110], ["Sesame oil", 8], ["Teriyaki sauce", 35], ["Mixed dried herbs/spices", 3]], "steps": "1. Pat tofu dry, cube and coat lightly with oil. 2. Air-fry at 190°C/375°F for 12–16 min until crisp. 3. Serve with cooked rice, steamed broccoli/edamame and teriyaki.", "storage": "Keep toppings separate; refrigerate cooked components 3–4 days.", "notes": ""},
    {"id": "honey-salmon", "name": "Honey Soy Air-Fryer Salmon", "type": "Dinner", "calories": 833, "protein": 47, "carbs": 91, "fat": 30, "method": "Air fryer", "minutes": 25, "ingredients": [["Salmon fillet (raw)", 175], ["Rice (dry)", 80], ["Broccoli (raw or frozen)", 160], ["Lower-sodium soy sauce", 19], ["Honey", 17], ["Sesame oil", 6], ["Mixed dried herbs/spices", 3]], "steps": "1. Stir together honey and soy; brush onto salmon. 2. Air-fry 190°C/375°F to 63°C/145°F. 3. Serve over cooked rice with broccoli and sesame oil.", "storage": "Best fresh.", "notes": ""},
    {"id": "ginger-chicken", "name": "Ginger Garlic Chicken & Rice", "type": "Dinner", "calories": 834, "protein": 58, "carbs": 107, "fat": 18, "method": "Stovetop", "minutes": 24, "ingredients": [["Chicken breast (raw)", 210], ["Rice (dry)", 95], ["Carrots (raw)", 105], ["Zucchini (raw)", 135], ["Sesame oil", 11], ["Lower-sodium soy sauce", 25], ["Honey", 17], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook rice. 2. Stir-fry sliced chicken to 74°C/165°F and add vegetables. 3. Toss with sesame oil, soy, ginger, garlic and honey.", "storage": "Refrigerate up to 3–4 days.", "notes": ""},
    {"id": "bonus-mocha-oats", "name": "Chocolate Overnight Oats", "type": "Breakfast", "calories": 705, "protein": 42, "carbs": 101, "fat": 20, "method": "Make-ahead", "minutes": 7, "ingredients": [["Rolled oats (dry)", 65], ["2% milk", 180], ["Plain nonfat Greek yogurt", 175], ["Banana (peeled)", 105], ["Natural peanut butter", 18], ["Unsweetened cocoa powder", 10], ["Honey", 12]], "steps": "1. Combine oats, milk, yogurt and cocoa in a jar. 2. Add banana, peanut butter and honey. 3. Refrigerate overnight.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "bonus-apple-bake", "name": "Apple Walnut Baked Oat Squares", "type": "Breakfast", "calories": 694, "protein": 38, "carbs": 86, "fat": 24, "method": "Make-ahead + oven", "minutes": 35, "ingredients": [["Rolled oats (dry)", 65], ["2% milk", 130], ["Whole eggs (without shell)", 55], ["Apple (cored)", 130], ["Walnuts", 17], ["Maple syrup", 16], ["Plain nonfat Greek yogurt", 125], ["Baking powder", 3]], "steps": "1. Mix oats, milk, egg, apple, walnuts, syrup and baking powder. 2. Bake at 175°C/350°F for 25–30 min. 3. Cool, chill and portion; serve with yogurt.", "storage": "Refrigerate 3–4 days, or freeze squares.", "notes": ""},
    {"id": "bonus-strawberry-cheesecake", "name": "Strawberry Cheesecake Breakfast Jars", "type": "Breakfast", "calories": 694, "protein": 43, "carbs": 95, "fat": 17, "method": "Make-ahead", "minutes": 8, "ingredients": [["Plain nonfat Greek yogurt", 265], ["Rolled oats (dry)", 50], ["Strawberries", 155], ["Granola", 35], ["Almonds", 14], ["Honey", 18]], "steps": "1. Mix yogurt with honey. 2. Layer with strawberries and oats, then refrigerate overnight. 3. Keep granola/almonds separate until eating.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "bonus-breakfast-bagel", "name": "Freezer Egg & Cheese Breakfast Bagel", "type": "Breakfast", "calories": 696, "protein": 49, "carbs": 77, "fat": 22, "method": "Make-ahead + freezer", "minutes": 20, "ingredients": [["Whole-wheat bagel", 110], ["Whole eggs (without shell)", 100], ["Liquid egg whites", 135], ["Cheddar cheese", 30], ["Spinach (raw)", 55], ["Orange (peeled)", 135]], "steps": "1. Scramble eggs and whites with spinach. 2. Build bagel sandwiches with cheese, wrap individually and freeze. 3. Thaw overnight in fridge and reheat until steaming hot; eat orange on the side.", "storage": "Freeze wrapped bagels up to 2 months; refrigerated sandwiches 3–4 days.", "notes": ""},
    {"id": "bonus-buffalo-potato", "name": "Buffalo Chicken Loaded Potato", "type": "Lunch", "calories": 802, "protein": 73, "carbs": 81, "fat": 20, "method": "Air fryer", "minutes": 32, "ingredients": [["Chicken breast (raw)", 210], ["Potatoes (raw)", 390], ["Broccoli (raw or frozen)", 125], ["Plain nonfat Greek yogurt", 100], ["Cheddar cheese", 21], ["Hot sauce", 23], ["Olive oil", 6], ["Mixed dried herbs/spices", 3]], "steps": "1. Air-fry potato chunks until tender. 2. Air-fry chicken to 74°C/165°F and toss with hot sauce. 3. Add broccoli, yogurt and cheddar.", "storage": "Portion cooked components; freeze later servings.", "notes": ""},
    {"id": "bonus-pesto-chicken", "name": "Pesto Chicken Pasta Salad", "type": "Lunch", "calories": 797, "protein": 65, "carbs": 75, "fat": 27, "method": "Air fryer + batch", "minutes": 25, "ingredients": [["Chicken breast (raw)", 190], ["Whole-wheat pasta (dry)", 90], ["Spinach (raw)", 65], ["Tomatoes (raw)", 105], ["Basil pesto", 30], ["Parmesan cheese", 18], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook pasta. 2. Air-fry chicken to 74°C/165°F and chop. 3. Toss with tomatoes, spinach, pesto and Parmesan.", "storage": "Refrigerate 3–4 days; freeze cooked chicken if needed.", "notes": ""},
    {"id": "bonus-tuna-wrap", "name": "Tuna Chickpea Wrap", "type": "Lunch", "calories": 804, "protein": 65, "carbs": 91, "fat": 20, "method": "No-cook", "minutes": 9, "ingredients": [["Canned tuna (drained)", 140], ["Chickpeas (canned, drained)", 145], ["Whole-wheat tortilla", 95], ["Plain nonfat Greek yogurt", 90], ["Romaine or mixed lettuce", 80], ["Tomatoes (raw)", 80], ["Olive oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Drain tuna and chickpeas. 2. Mix with yogurt and chopped vegetables. 3. Roll in tortilla with olive oil.", "storage": "Assemble just before eating; refrigerate mixed filling for 1–2 days.", "notes": ""},
    {"id": "bonus-turkey-burger-lunch", "name": "Turkey Burger Rice Prep Bowl", "type": "Lunch", "calories": 806, "protein": 49, "carbs": 77, "fat": 33, "method": "Air fryer + batch", "minutes": 25, "ingredients": [["93% lean ground turkey (raw)", 185], ["Rice (dry)", 80], ["Romaine or mixed lettuce", 60], ["Tomatoes (raw)", 90], ["Avocado flesh", 50], ["Plain nonfat Greek yogurt", 55], ["Olive oil", 6], ["Mixed dried herbs/spices", 3]], "steps": "1. Season and form turkey patties. 2. Air-fry to 74°C/165°F. 3. Serve with rice, vegetables, avocado and yogurt sauce.", "storage": "Freeze extra cooked patties immediately for later in week.", "notes": ""},
    {"id": "bonus-banana-toast", "name": "Peanut Butter Banana Toast & Milk", "type": "Snack", "calories": 420, "protein": 17, "carbs": 58, "fat": 16, "method": "No-cook", "minutes": 4, "ingredients": [["Whole-grain bread", 55], ["Natural peanut butter", 21], ["Banana (peeled)", 85], ["2% milk", 155]], "steps": "1. Spread peanut butter over bread. 2. Top with sliced banana, drink chilled milk.", "storage": "Pack components separately if preparing ahead.", "notes": ""},
    {"id": "bonus-turkey-rollups", "name": "Turkey Egg Wrap Snack", "type": "Snack", "calories": 415, "protein": 31, "carbs": 36, "fat": 17, "method": "Batch + no-cook", "minutes": 8, "ingredients": [["93% lean ground turkey (raw)", 85], ["Whole eggs (without shell)", 50], ["Whole-wheat tortilla", 40], ["Plain nonfat Greek yogurt", 45], ["Apple (cored)", 100]], "steps": "1. Cook ground turkey and hard-boil egg in a batch. 2. Roll into tortilla with yogurt; eat apple alongside.", "storage": "Refrigerate filling; consume assembled wrap within 1–2 days.", "notes": ""},
    {"id": "bonus-berry-parfait", "name": "Cottage Berry Granola Parfait", "type": "Snack", "calories": 421, "protein": 27, "carbs": 54, "fat": 10, "method": "Make-ahead", "minutes": 5, "ingredients": [["2% cottage cheese", 205], ["Mixed berries", 130], ["Granola", 35], ["Honey", 10]], "steps": "1. Portion cottage cheese and fruit. 2. Pack granola separately so it stays crunchy; drizzle honey at serving.", "storage": "Refrigerate 2–3 days.", "notes": ""},
    {"id": "bonus-choc-smoothie", "name": "Chocolate Banana Peanut Butter Shake", "type": "Snack", "calories": 410, "protein": 29, "carbs": 49, "fat": 15, "method": "Make-ahead", "minutes": 5, "ingredients": [["2% milk", 205], ["Plain nonfat Greek yogurt", 145], ["Banana (peeled)", 105], ["Natural peanut butter", 18], ["Unsweetened cocoa powder", 10]], "steps": "1. Blend together the night before, refrigerate in a sealed bottle and shake before drinking.", "storage": "Drink within 24 hours, chilled.", "notes": ""},
    {"id": "bonus-taco-chicken", "name": "Air-Fryer Taco Chicken Bowls", "type": "Dinner", "calories": 838, "protein": 63, "carbs": 101, "fat": 19, "method": "Air fryer", "minutes": 28, "ingredients": [["Chicken breast (raw)", 205], ["Rice (dry)", 80], ["Black beans (canned, drained)", 115], ["Bell peppers (raw)", 105], ["Avocado flesh", 40], ["Salsa", 55], ["Olive oil", 6], ["Mixed dried herbs/spices", 3]], "steps": "1. Air-fry taco-seasoned chicken to 74°C/165°F. 2. Cook rice, warm beans and peppers. 3. Top with avocado and salsa.", "storage": "Refrigerate 3–4 days; freeze later-week portions.", "notes": ""},
    {"id": "bonus-salmon-glaze", "name": "Honey Garlic Air-Fryer Salmon", "type": "Dinner", "calories": 842, "protein": 48, "carbs": 91, "fat": 31, "method": "Air fryer", "minutes": 24, "ingredients": [["Salmon fillet (raw)", 175], ["Rice (dry)", 80], ["Broccoli (raw or frozen)", 170], ["Honey", 16], ["Lower-sodium soy sauce", 20], ["Sesame oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Brush salmon with honey, soy and garlic. 2. Air-fry at 190°C/375°F to 63°C/145°F. 3. Serve with rice and broccoli.", "storage": "Best cooked fresh.", "notes": ""},
    {"id": "bonus-pork-medallions", "name": "Air-Fryer Pork Medallions & Sweet Potato", "type": "Dinner", "calories": 833, "protein": 75, "carbs": 82, "fat": 25, "method": "Air fryer", "minutes": 35, "ingredients": [["Pork tenderloin (raw)", 260], ["Sweet potatoes (raw)", 330], ["Broccoli (raw or frozen)", 170], ["Olive oil", 13], ["Plain nonfat Greek yogurt", 75], ["Mixed dried herbs/spices", 3]], "steps": "1. Dice and oil sweet potato; air-fry at 190°C/375°F 20–25 min. 2. Air-fry pork medallions to 63°C/145°F, rest 3 min. 3. Steam broccoli and use yogurt as a sauce.", "storage": "Refrigerate 3–4 days.", "notes": ""},
    {"id": "bonus-chicken-parm", "name": "Easy Air-Fryer Chicken Parmesan", "type": "Dinner", "calories": 838, "protein": 72, "carbs": 82, "fat": 24, "method": "Air fryer", "minutes": 30, "ingredients": [["Chicken breast (raw)", 205], ["Whole-wheat pasta (dry)", 85], ["Marinara sauce", 155], ["Part-skim mozzarella", 50], ["Zucchini (raw)", 130], ["Olive oil", 6], ["Mixed dried herbs/spices", 3]], "steps": "1. Season and air-fry chicken to 74°C/165°F. 2. Top with marinara and cheese; air-fry 2 more min to melt. 3. Serve with pasta and sautéed zucchini.", "storage": "Refrigerate up to 3–4 days.", "notes": ""},
    {"id": "bonus-cod-tacos", "name": "Crispy Air-Fryer Cod Tacos", "type": "Dinner", "calories": 840, "protein": 70, "carbs": 90, "fat": 24, "method": "Air fryer", "minutes": 23, "ingredients": [["Cod fillet (raw)", 250], ["Corn tortillas", 115], ["Black beans (canned, drained)", 125], ["Shredded cabbage", 110], ["Plain nonfat Greek yogurt", 60], ["Avocado flesh", 55], ["Olive oil", 10], ["Mixed dried herbs/spices", 3]], "steps": "1. Season fish and air-fry to 63°C/145°F. 2. Warm tortillas, mix cabbage with yogurt, and assemble with avocado. 3. Serve beans alongside.", "storage": "Best assembled fresh.", "notes": ""},
    {"id": "bonus-bolognese", "name": "Simple Turkey Bolognese", "type": "Dinner", "calories": 831, "protein": 57, "carbs": 71, "fat": 36, "method": "Stovetop", "minutes": 25, "ingredients": [["93% lean ground turkey (raw)", 190], ["Whole-wheat pasta (dry)", 75], ["Marinara sauce", 145], ["Spinach (raw)", 65], ["Parmesan cheese", 19], ["Olive oil", 7], ["Mixed dried herbs/spices", 3]], "steps": "1. Brown ground turkey to 74°C/165°F. 2. Stir in marinara and spinach, simmer 5 min. 3. Boil pasta and combine, sprinkle Parmesan.", "storage": "Freeze sauce portions; make fresh pasta as needed.", "notes": ""},
    {"id": "bonus-shrimp-noodles", "name": "Ginger Shrimp Noodle Bowls", "type": "Dinner", "calories": 839, "protein": 78, "carbs": 103, "fat": 15, "method": "Stovetop", "minutes": 20, "ingredients": [["Peeled shrimp (raw)", 245], ["Soba noodles (dry)", 100], ["Broccoli (raw or frozen)", 150], ["Carrots (raw)", 100], ["Sesame oil", 12], ["Teriyaki sauce", 45], ["Mixed dried herbs/spices", 3]], "steps": "1. Boil noodles. 2. Stir-fry shrimp and vegetables until cooked. 3. Toss with sesame oil and teriyaki.", "storage": "Best fresh.", "notes": ""},
    {"id": "bonus-salmon-quinoa", "name": "Lemon Salmon Quinoa Bowl", "type": "Dinner", "calories": 832, "protein": 52, "carbs": 70, "fat": 38, "method": "Air fryer", "minutes": 25, "ingredients": [["Salmon fillet (raw)", 175], ["Quinoa (dry)", 85], ["Broccoli (raw or frozen)", 135], ["Tomatoes (raw)", 105], ["Olive oil", 9], ["Lemon/lime juice", 15], ["Mixed dried herbs/spices", 3]], "steps": "1. Cook quinoa. 2. Air-fry salmon to 63°C/145°F. 3. Steam broccoli and toss with tomatoes, olive oil and lemon.", "storage": "Cook salmon fresh when possible.", "notes": ""}
  ];
  const catalogue = new Map(recipes.map(recipe => [recipe.id, recipe]));
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  const nutrients = ['calories', 'protein', 'carbs', 'fat'];
  const labels = {calories: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat'};
  const storageKey = 'forgeFuel.meals.v1';
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const numberFormat = new Intl.NumberFormat(undefined, {maximumFractionDigits: 1});
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const number = value => numberFormat.format(value);
  const zero = () => ({calories: 0, protein: 0, carbs: 0, fat: 0, count: 0, servings: 0});
  const micros = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    recipe: '<path d="M4 5.5c2.8-1.4 5.2-1.4 8 .1 2.8-1.5 5.2-1.5 8-.1v13c-2.8-1.4-5.2-1.4-8 .1-2.8-1.5-5.2-1.5-8-.1zM12 6v12"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0ZM7 20h10M9 7c-2-2 2-2 0-4M14 7c-2-2 2-2 0-4"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    edit: '<path d="m14 6 4 4M4 20l4-.8L20 7l-4-4L4.8 15z"/>',
    trash: '<path d="M3 7h18M9 7V4h6v3m-10 0 1 13h12l1-13M10 10v7m4-7v7"/>'
  };
  const icon = (name, size = 18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${micros[name]}</svg>`;
  function localDate(value = new Date()) {
    return [value.getFullYear(), String(value.getMonth() + 1).padStart(2, '0'), String(value.getDate()).padStart(2, '0')].join('-');
  }
  function prettyDate(key, options = {weekday: 'short', month: 'short', day: 'numeric'}) {
    return new Date(key + 'T12:00:00').toLocaleDateString(undefined, options);
  }
  function validDay(date) {
    return datePattern.test(date) && localDate(new Date(date + 'T12:00:00')) === date;
  }
  function readRows() {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(saved)) throw new Error('Unreadable meal log');
    return saved;
  }
  function validEntry(row) {
    if (!row || typeof row.id !== 'string' || !row.id.trim() || !validDay(row.date) ||
        typeof row.createdAt !== 'string' || !Number.isFinite(Date.parse(row.createdAt)) ||
        !Number.isFinite(row.servings) || row.servings < .01 || row.servings > 100) return false;
    if (row.recipeId !== undefined) return catalogue.has(row.recipeId) && row.food === undefined;
    const food = row.food;
    return !!food && typeof food.name === 'string' && !!food.name.trim() && food.name.length <= 120 &&
      mealTypes.includes(food.type) && nutrients.every(key => Number.isFinite(food[key]) && food[key] >= 0 && food[key] <= 100000);
  }
  function getRow(row) {
    if (!validEntry(row)) return null;
    const food = row.recipeId ? catalogue.get(row.recipeId) : row.food;
    return {
      id: row.id, date: row.date, createdAt: row.createdAt || '', recipeId: row.recipeId,
      name: food.name, type: food.type, servings: row.servings,
      ...Object.fromEntries(nutrients.map(key => [key, food[key] * row.servings]))
    };
  }
  function entries() {
    try {
      return readRows().map(getRow).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
    } catch { return []; }
  }
  function dayTotals(rows) {
    const result = zero();
    for (const row of rows) {
      nutrients.forEach(key => { result[key] += row[key]; });
      result.servings += row.servings;
      result.count++;
    }
    return result;
  }
  const totals = (date = localDate()) => dayTotals(entries().filter(row => row.date === date));
  const dates = () => [...new Set(entries().map(row => row.date))].sort();
  const state = {tab: 'library', date: localDate(), q: '', type: 'All', limit: 12, range: 7};
  let root;
  let dialog;
  let activeRow = null;
  let activeRecipe = null;
  let lastTrigger;

  function metricCells(values, empty, units = true) {
    return nutrients.map(key => `<div class="fuel-metric"><span>${labels[key]}</span><strong>${empty ? '—' : number(Math.round(values[key]))}${!empty && units ? `<small>${key === 'calories' ? 'kcal' : 'g'}</small>` : ''}</strong></div>`).join('');
  }
  function dateInput(id, key, label = 'Log date') {
    return `<label class="fuel-field">${label}<input id="${id}" name="date" type="date" value="${esc(key)}" max="${localDate()}" required></label>`;
  }
  function heading() {
    return `<header class="fuel-pageheading"><div><h1>Nutrition<span>.</span></h1></div><button class="fuel-button" data-action="custom">${icon('plus')} Log custom meal</button></header>
      <nav class="fuel-tabs" aria-label="Nutrition views">${[['library','Meal library'],['log','Food log'],['trends','Intake trends']].map(([key,label]) => `<button data-tab="${key}" ${state.tab === key ? 'aria-current="page"' : ''}>${label}</button>`).join('')}</nav>`;
  }
  function library() {
    return `<section class="fuel-hero"><div><div class="fuel-kicker">${icon('recipe',17)} RECIPE COLLECTION</div><h2>FORM &amp; FUEL</h2><p>84 recipes with weighed ingredients and estimated macros per serving.</p></div></section>
      <div class="fuel-filter"><label class="fuel-search">${icon('search')}<input type="search" id="fuel-search" aria-label="Search recipes or ingredients" placeholder="Search recipes or ingredients" value="${esc(state.q)}"></label>
      <div class="fuel-chips" aria-label="Filter by meal type">${['All', ...mealTypes].map(type => `<button data-type="${type}" aria-pressed="${state.type === type}">${type}</button>`).join('')}</div></div>
      <section aria-label="Recipes"><p class="fuel-count" id="fuel-count" aria-live="polite"></p><div id="fuel-results" class="fuel-cards"></div><div id="fuel-more"></div></section>`;
  }
  const normalized = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const searchText = new Map(recipes.map(r => [r.id, normalized([r.name, r.method, ...r.ingredients.map(ingredient => ingredient[0])].join(' '))]));
  function showResults() {
    const terms = normalized(state.q).trim().split(/\s+/);
    const found = recipes.filter(r => (state.type === 'All' || r.type === state.type) && terms.every(term => searchText.get(r.id).includes(term)));
    root.querySelector('#fuel-count').textContent = `${found.length} recipe${found.length === 1 ? '' : 's'}`;
    root.querySelector('#fuel-results').innerHTML = found.slice(0, state.limit).map(r => `<button type="button" class="fuel-card" data-recipe="${r.id}">
      <span class="fuel-cardtop"><span class="fuel-kicker">${r.type}</span><span class="fuel-time">${icon('time',14)} ${r.minutes} min</span></span>
      <strong>${esc(r.name)}</strong><span class="fuel-cardstats">${number(r.calories)} kcal <i>·</i> ${r.protein} g protein</span>
      <span class="fuel-cardbottom"><span>${esc(r.method)}</span>${icon('recipe')}</span></button>`).join('') || `<div class="fuel-empty"><strong>No matching recipes</strong><p>Try another ingredient or meal type.</p><button class="fuel-small" data-action="clear-filters">Clear filters</button></div>`;
    root.querySelector('#fuel-more').innerHTML = found.length > state.limit ? `<button class="fuel-more" data-action="more">Show ${Math.min(found.length-state.limit,12)} more recipes</button>` : '';
  }
  function logView() {
    const rows = entries().filter(row => row.date === state.date);
    return `<div class="fuel-sectionhead"><h2>Daily food log</h2>${dateInput('fuel-day',state.date,'View date')}</div>
      <div class="fuel-metrics">${metricCells(dayTotals(rows), !rows.length)}</div>
      <div class="fuel-sectionhead"><h3>Logged meals</h3><button class="fuel-small" data-tab="library">${icon('plus',15)} Add from library</button></div>
      ${rows.length ? `<div class="fuel-rows">${rows.map(row => `<div class="fuel-logrow"><div class="fuel-rowicon">${icon('bowl')}</div><div class="fuel-rowmain"><span class="fuel-kicker">${esc(row.type)}</span><strong>${esc(row.name)}</strong><small>${number(row.servings)} serving${row.servings === 1 ? '' : 's'} · ${number(row.protein)} g protein</small></div><b class="fuel-logcal">${number(Math.round(row.calories))} <small>kcal</small></b><button class="fuel-iconbtn" data-edit="${esc(row.id)}" aria-label="Edit ${esc(row.name)}">${icon('edit',17)}</button></div>`).join('')}</div>` :
        `<div class="fuel-empty">${icon('bowl',28)}<strong>No meals logged for ${prettyDate(state.date)}</strong><p>Add a recipe from the library or log a custom meal.</p></div>`}`;
  }
  function trends() {
    const end = new Date(state.date + 'T12:00:00');
    const keys = Array.from({length: state.range}, (_, i) => {
      const date = new Date(end);
      date.setDate(end.getDate() - state.range + 1 + i);
      return localDate(date);
    });
    const groups = new Map();
    for (const row of entries()) {
      if (row.date >= keys[0] && row.date <= state.date) {
        if (!groups.has(row.date)) groups.set(row.date, []);
        groups.get(row.date).push(row);
      }
    }
    const daily = keys.map(key => ({key, ...dayTotals(groups.get(key) || [])}));
    const logged = daily.filter(day => day.count);
    const max = Math.max(...daily.map(day => day.calories), 1);
    const avg = zero();
    if (logged.length) nutrients.forEach(key => { avg[key] = logged.reduce((sum, day) => sum + day[key], 0) / logged.length; });
    return `<div class="fuel-sectionhead"><h2>Intake trends</h2>${dateInput('fuel-day',state.date,'Through date')}</div>
      <div class="fuel-trendpanel"><div class="fuel-sectionhead"><div><h3>Daily calories</h3><p>${prettyDate(keys[0])} – ${prettyDate(state.date)} · ${logged.length} of ${state.range} days logged</p></div>
      <div class="fuel-chips" aria-label="Choose time range">${[7,30,90].map(range => `<button data-days="${range}" aria-pressed="${range === state.range}">${range}d</button>`).join('')}</div></div>
      ${logged.length ? `<div class="fuel-chart" aria-label="Calories by day">${daily.map(day => `<div class="fuel-chart-col" title="${prettyDate(day.key)} · ${day.count ? number(Math.round(day.calories)) + ' kcal' : 'Unlogged'}"><span style="height:${day.count ? Math.max(3,100*day.calories/max) : 0}%"></span></div>`).join('')}</div><div class="fuel-chart-axis"><span>${prettyDate(keys[0],{month:'short',day:'numeric'})}</span><span>${prettyDate(state.date,{month:'short',day:'numeric'})}</span></div>` :
        '<div class="fuel-empty"><strong>No meals logged in this range</strong><p>Your daily calorie totals will appear here as you log meals.</p></div>'}</div>
      <div class="fuel-sectionhead"><div><h3>Average per logged day</h3><p>Calculated from the meals you recorded.</p></div></div>
      <div class="fuel-metrics">${metricCells(avg, !logged.length)}</div>
      ${logged.length ? `<div class="fuel-sectionhead"><h3>Daily totals</h3></div><div class="fuel-history-wrap"><table class="fuel-history"><thead><tr><th scope="col">Day</th>${nutrients.map(key=>`<th scope="col">${labels[key]}</th>`).join('')}</tr></thead><tbody>${logged.reverse().map(day => `<tr><th scope="row"><button data-day="${day.key}" class="fuel-link">${prettyDate(day.key)}</button></th>${nutrients.map(k=>`<td>${number(Math.round(day[k]))} ${k === 'calories' ? 'kcal' : 'g'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}`;
  }
  function draw() {
    if (!root?.isConnected) return;
    root.innerHTML = heading() + (state.tab === 'library' ? library() : state.tab === 'log' ? logView() : trends()) + '<dialog class="fuel-dialog" aria-labelledby="fuel-dialog-title"></dialog><div class="fuel-notice" role="status"></div>';
    if (state.tab === 'library') showResults();
    dialog = root.querySelector('dialog');
    dialog.addEventListener('close', () => { if (lastTrigger?.isConnected) lastTrigger.focus(); });
    dialog.addEventListener('click', event => { if (event.target === dialog && !event.target.closest('.fuel-dialog-body')) dialog.close(); });
  }
  function recipeContents(recipe, servings) {
    const scaled = Object.fromEntries(nutrients.map(key => [key, recipe[key] * servings]));
    return `<div class="fuel-metrics">${metricCells(scaled,false)}</div><h3>Ingredients</h3>
      <ul class="fuel-ingredients">${recipe.ingredients.map(([label, grams]) => `<li><span>${esc(label)}</span><b>${number(grams * servings)} g</b></li>`).join('')}</ul>`;
  }
  function servingsField(quantity = 1) {
    return `<label class="fuel-field">Servings<input id="fuel-servings" name="servings" type="number" min="0.01" max="100" step="0.01" inputmode="decimal" required value="${numberForInput(quantity)}"></label>`;
  }
  const numberForInput = value => Number(value).toString();
  function showDialog({recipe, row}) {
    lastTrigger = document.activeElement;
    activeRecipe = recipe || null;
    activeRow = row || null;
    const date = row?.date || state.date;
    const food = row?.food;
    const amount = row?.servings || 1;
    const header = recipe ? esc(recipe.name) : row ? 'Edit custom meal' : 'Log a custom meal';
    const detail = recipe ? `<span class="fuel-kicker">${recipe.type} · ${esc(recipe.method)} · ${recipe.minutes} MIN</span>` : '';
    const steps = recipe?.steps.split(/\s(?=\d+\.\s)/).map(item => item.replace(/^\d+\.\s*/, ''));
    dialog.innerHTML = `<form class="fuel-dialog-body" id="fuel-form"><div class="fuel-dialoghead"><div>${detail}<h2 id="fuel-dialog-title">${header}</h2></div><button type="button" class="fuel-iconbtn" data-action="close" aria-label="Close">${icon('close')}</button></div>
      ${recipe ? '' : `<div class="fuel-formfields"><label class="fuel-field">Meal name<input name="name" type="text" required maxlength="120" placeholder="e.g. Greek yogurt and granola" value="${esc(food?.name || '')}"></label>
      <label class="fuel-field">Meal type<select name="type">${mealTypes.map(type => `<option ${food?.type === type ? 'selected' : ''}>${type}</option>`).join('')}</select></label></div>
      <h3>Nutrition per serving</h3><div class="fuel-formmacros">${nutrients.map(key=>`<label class="fuel-field">${labels[key]} (${key === 'calories' ? 'kcal' : 'g'})<input name="${key}" type="number" inputmode="decimal" required min="0" max="100000" step="0.1" placeholder="0" value="${esc(food?.[key] ?? '')}"></label>`).join('')}</div>`}
      <div class="fuel-formfields">${dateInput('fuel-log-date',date)}${servingsField(amount)}</div>
      ${recipe ? `<div id="fuel-scaled">${recipeContents(recipe,amount)}</div><h3>Preparation</h3><ol class="fuel-steps">${steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol><div class="fuel-storage"><strong>Storage</strong><p>${esc(recipe.storage)}</p>${recipe.notes ? `<p>${esc(recipe.notes)}</p>` : ''}</div>` : ''}
      <div class="fuel-error" role="alert"></div><div class="fuel-dialogfoot">${row ? `<button type="button" class="fuel-delete" data-action="remove">${icon('trash',16)} Remove entry</button>` : ''}
      <button type="submit" class="fuel-button">${icon(row ? 'edit' : 'plus',16)} ${row ? 'Save changes' : 'Log meal'}</button></div></form>`;
    dialog.showModal();
    if (recipe) dialog.querySelector('[data-action="close"]').focus();
    else dialog.querySelector('input[name="name"]').focus();
  }
  function notify(text) {
    if (window.ForgeUI?.toast) window.ForgeUI.toast(text);
    else if (root.querySelector('.fuel-notice')) root.querySelector('.fuel-notice').textContent = text;
  }
  async function changeStorage(transform) {
    const apply = () => localStorage.setItem(storageKey, JSON.stringify(transform(readRows())));
    if (navigator.locks) await navigator.locks.request(storageKey, apply);
    else apply();
  }
  async function changeEntry(event, remove = false) {
    const form = dialog.querySelector('form');
    if (!form || form.dataset.busy) return;
    const rowId = activeRow?.id;
    let record;
    if (!remove) {
      if (!form.reportValidity()) return;
      const fields = new FormData(form);
      const date = fields.get('date');
      if (!validDay(date) || date > localDate()) return;
      record = {
        id: rowId || (crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2)),
        date, servings: Number(fields.get('servings')),
        createdAt: activeRow?.createdAt || new Date().toISOString()
      };
      if (activeRecipe) record.recipeId = activeRecipe.id;
      else {
        const name = fields.get('name').trim();
        if (!name) {
          form.elements.name.setCustomValidity('Enter a meal name.');
          form.elements.name.reportValidity();
          return;
        }
        record.food = {name, type: fields.get('type'), ...Object.fromEntries(nutrients.map(key => [key, Number(fields.get(key))]))};
      }
    }
    form.dataset.busy = 'true';
    try {
      await changeStorage(rows => {
        if (rowId && !rows.some(row => row.id === rowId)) throw new Error('Entry missing');
        const remaining = rows.filter(row => row.id !== rowId);
        return remove ? remaining : remaining.concat(record);
      });
    } catch {
      delete form.dataset.busy;
      form.querySelector('.fuel-error').textContent = 'This change could not be saved. Reopen the food log and check browser storage.';
      return;
    }
    state.date = remove ? activeRow.date : record.date;
    state.tab = 'log';
    dialog.close();
    draw();
    notify(remove ? 'Meal removed' : rowId ? 'Meal updated' : 'Meal logged');
    window.dispatchEvent(new CustomEvent('forge:change', {detail: {area: 'nutrition'}}));
  }
  function click(event) {
    const button = event.target.closest('button');
    if (!button || !root.contains(button)) return;
    const {action, recipe, type, tab, days, edit, day} = button.dataset;
    if (recipe) { showDialog({recipe: catalogue.get(recipe)}); return; }
    if (edit) {
      let row;
      try { row = readRows().find(item => item.id === edit); } catch { /* handled below */ }
      if (row) showDialog({recipe: catalogue.get(row.recipeId), row});
      else { draw(); notify('This entry is no longer available.'); }
      return;
    }
    if (action === 'close') { dialog.close(); return; }
    if (action === 'custom') { showDialog({}); return; }
    if (action === 'remove') {
      const footer = button.closest('.fuel-dialogfoot');
      footer.innerHTML = '<strong>Remove this meal?</strong><button type="button" class="fuel-small" data-action="keep">Keep entry</button><button type="button" class="fuel-button" data-action="confirm-remove">Remove</button>';
      footer.querySelector('[data-action="keep"]').focus();
      return;
    }
    if (action === 'keep') {
      const recipe = activeRecipe;
      const row = activeRow;
      dialog.close();
      showDialog({recipe, row});
      return;
    }
    if (action === 'confirm-remove') { changeEntry(event,true); return; }
    if (action === 'more') {
      const start = state.limit;
      state.limit += 12;
      showResults();
      root.querySelectorAll('.fuel-card')[start]?.focus();
      return;
    }
    if (type || action === 'clear-filters') {
      if (action === 'clear-filters') { state.type = 'All'; state.q = ''; root.querySelector('#fuel-search').value = ''; }
      else state.type = type;
      state.limit = 12;
      root.querySelectorAll('[data-type]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.type === state.type)));
      showResults();
      return;
    }
    if (tab) state.tab = tab;
    else if (days) state.range = Number(days);
    else if (day && validDay(day)) { state.date = day; state.tab = 'log'; }
    else return;
    draw();
    if (tab) root.querySelector('[data-tab="' + tab + '"]')?.focus({preventScroll: true});
    else if (days) root.querySelector('[data-days="' + days + '"]')?.focus({preventScroll: true});
  }
  function render(host, options = {}) {
    state.tab = ['library','log','trends'].includes(options.tab) ? options.tab : 'library';
    state.date = validDay(options.date) && options.date <= localDate() ? options.date : localDate();
    host.innerHTML = '<section class="forge-fuel"></section>';
    root = host.firstElementChild;
    root.addEventListener('click', click);
    root.addEventListener('submit', event => { if (event.target.id === 'fuel-form') { event.preventDefault(); changeEntry(event); } });
    root.addEventListener('input', event => {
      if (event.target.id === 'fuel-search') { state.q = event.target.value; state.limit = 12; showResults(); }
      if (event.target.id === 'fuel-servings' && activeRecipe && event.target.validity.valid)
        root.querySelector('#fuel-scaled').innerHTML = recipeContents(activeRecipe, Number(event.target.value));
      if (event.target.name === 'name') event.target.setCustomValidity('');
    });
    root.addEventListener('change', event => {
      if (event.target.id === 'fuel-day' && validDay(event.target.value) && event.target.value <= localDate()) { state.date = event.target.value; draw(); }
    });
    draw();
  }
  window.ForgeNutrition = {render, totals, dates, entries, validEntry};
})();
