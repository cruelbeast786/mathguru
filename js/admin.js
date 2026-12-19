
import { supabase } from "./supabase.js";

// ==========================================
// USER MANAGEMENT
// ==========================================

export async function loadUsers() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, username, role, status, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createUser(userData) {
  const { data, error } = await supabase.functions.invoke(
    "create-user",
    { body: userData }
  );

  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);

  return data;
}

export async function updateUserRole(userId, role) {
  const { data, error } = await supabase.functions.invoke(
    "update-user-role",
    { body: { userId, role } }
  );

  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);

  return data;
}

export async function updateUserStatus(userId, status) {
  const { data, error } = await supabase.functions.invoke(
    "update-user-status",
    { body: { userId, status } }
  );

  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);

  return data;
}

// ==========================================
// GRADE MANAGEMENT
// ==========================================

// Load all grades
export async function loadGrades() {
  const { data, error } = await supabase
    .from("grades")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
}

// Add a new grade
export async function createGrade(gradeData) {
  const { data, error } = await supabase
    .from("grades")
    .insert({
      name: gradeData.name,
      curriculum: gradeData.curriculum,
      sort_order: gradeData.sort_order ?? 0,
      is_active: true
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Update a grade
export async function updateGrade(gradeId, gradeData) {
  const { data, error } = await supabase
    .from("grades")
    .update({
      name: gradeData.name,
      curriculum: gradeData.curriculum,
      sort_order: gradeData.sort_order
    })
    .eq("id", gradeId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Activate or deactivate a grade
export async function updateGradeStatus(gradeId, isActive) {
  const { data, error } = await supabase
    .from("grades")
    .update({ is_active: isActive })
    .eq("id", gradeId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Delete a grade
export async function deleteGrade(gradeId) {
  const { error } = await supabase
    .from("grades")
    .delete()
    .eq("id", gradeId);

  if (error) throw error;
  return true;
}
// LOAD CHAPTERS
export async function loadChapters() {
  const { data, error } = await supabase
    .from("chapters")
    .select(`
      id,
      name,
      description,
      grade_id,
      sort_order,
      is_active,
      grades (
        name
      )
    `)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
}
//CREATE CHAPTERS
export async function createChapter(chapterData) {
  const { data, error } = await supabase
    .from("chapters")
    .insert({
      grade_id: chapterData.grade_id,
      name: chapterData.name,
      description: chapterData.description,
      sort_order: chapterData.sort_order ?? 0,
      is_active: true
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
//UPDATE CHAPTER
export async function updateChapter(chapterId, chapterData) {
  const { data, error } = await supabase
    .from("chapters")
    .update({
      grade_id: chapterData.grade_id,
      name: chapterData.name,
      description: chapterData.description,
      sort_order: chapterData.sort_order
    })
    .eq("id", chapterId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
//UPDATE CHAPTER STATUS
export async function updateChapterStatus(chapterId, isActive) {
  const { data, error } = await supabase
    .from("chapters")
    .update({ is_active: isActive })
    .eq("id", chapterId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
//DELETE CHAPTER
export async function deleteChapter(chapterId) {
  const { error } = await supabase
    .from("chapters")
    .delete()
    .eq("id", chapterId);

  if (error) throw error;
  return true;
}
// LOAD LESSONS
export async function loadNotes() {
  const { data, error } = await supabase
    .from("notes")
    .select(`
      id,
      title,
      content,
      chapter_id,
      lesson_number,
      video_url,
      is_published,
      created_at,
      chapters (
        name,
        grades (
          name
        )
      )
    `)
    .order("chapter_id", { ascending: true })
    .order("lesson_number", { ascending: true });

  if (error) throw error;
  return data;
}

// CREATE LESSON
export async function createNote(noteData) {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please log in again.");

  const { data, error } = await supabase
    .from("notes")
    .insert({
      chapter_id: noteData.chapter_id,
      lesson_number: noteData.lesson_number,
      title: noteData.title,
      content: noteData.content,
      video_url: noteData.video_url || null,
      created_by: userData.user.id,
      is_published: false
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE LESSON
export async function updateNote(noteId, noteData) {
  const { data, error } = await supabase
    .from("notes")
    .update({
      chapter_id: noteData.chapter_id,
      lesson_number: noteData.lesson_number,
      title: noteData.title,
      content: noteData.content,
      video_url: noteData.video_url || null
    })
    .eq("id", noteId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateNoteStatus(noteId, isPublished) {
  const { data, error } = await supabase
    .from("notes")
    .update({ is_published: isPublished })
    .eq("id", noteId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteNote(noteId) {
  const { error } = await supabase
    .from("notes")
    .delete()
    .eq("id", noteId);

  if (error) throw error;
  return true;
}
export async function loadLessons() {
  const { data, error } = await supabase
    .from("lessons")
    .select(`
      id,
      chapter_id,
      title,
      youtube_url,
      description,
      sort_order,
      is_published,
      created_at,
      chapters (
        name,
        grades (name)
      )
    `)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createLesson(lessonData) {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please log in again.");

  const { data, error } = await supabase
    .from("lessons")
    .insert({
      chapter_id: lessonData.chapter_id,
      title: lessonData.title,
      youtube_url: lessonData.youtube_url,
      description: lessonData.description,
      sort_order: lessonData.sort_order ?? 0,
      created_by: userData.user.id,
      is_published: false
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateLesson(lessonId, lessonData) {
  const { data, error } = await supabase
    .from("lessons")
    .update({
      chapter_id: lessonData.chapter_id,
      title: lessonData.title,
      youtube_url: lessonData.youtube_url,
      description: lessonData.description,
      sort_order: lessonData.sort_order
    })
    .eq("id", lessonId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateLessonStatus(lessonId, isPublished) {
  const { data, error } = await supabase
    .from("lessons")
    .update({ is_published: isPublished })
    .eq("id", lessonId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteLesson(lessonId) {
  const { error } = await supabase
    .from("lessons")
    .delete()
    .eq("id", lessonId);

  if (error) throw error;
  return true;
}
export async function loadQuestions() {
  const { data, error } = await supabase.rpc("admin_list_questions");

  if (error) throw error;
  return data;
}

export async function createQuestion(questionData) {
  const { data, error } = await supabase
    .from("questions")
    .insert({
      chapter_id: questionData.chapter_id,
      question_text: questionData.question_text,
      option_a: questionData.option_a,
      option_b: questionData.option_b,
      option_c: questionData.option_c,
      option_d: questionData.option_d,
      correct_option: questionData.correct_option,
      explanation: questionData.explanation,
      difficulty: questionData.difficulty,
      is_published: false
    });
    

  if (error) throw error;
  return data;
}

export async function updateQuestion(questionId, questionData) {
  const { data, error } = await supabase
    .from("questions")
    .update({
      chapter_id: questionData.chapter_id,
      question_text: questionData.question_text,
      option_a: questionData.option_a,
      option_b: questionData.option_b,
      option_c: questionData.option_c,
      option_d: questionData.option_d,
      correct_option: questionData.correct_option,
      explanation: questionData.explanation,
      difficulty: questionData.difficulty
    })
    .eq("id", questionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}



export async function deleteQuestion(questionId) {
  const { error } = await supabase
    .from("questions")
    .delete()
    .eq("id", questionId);

  if (error) throw error;
  return true;
}
export async function updateQuestionStatus(questionId, isPublished) {
  const { error } = await supabase
    .from("questions")
    .update({ is_published: isPublished })
    .eq("id", questionId);

  if (error) throw error;
  return true;
}
export async function loadPracticeQuestions(chapterId) {
  const { data, error } = await supabase.rpc(
    "get_practice_questions",
    { p_chapter_id: chapterId }
  );

  if (error) throw error;
  return data;
}


export async function checkPracticeAnswer(questionId, selectedOption) {
  const { data, error } = await supabase.rpc(
    "check_practice_answer",
    {
      p_question_id: questionId,
      p_selected_option: selectedOption
    }
  );

  if (error) throw error;

  const answer = data[0];

  // Check and award newly earned achievements
  const { error: achievementError } = await supabase.rpc(
    "award_student_achievements"
  );

  if (achievementError) {
    console.error("Achievement awarding failed:", achievementError);
  }

  return answer;
}


export async function loadStudentProgress() {
  const { data, error } = await supabase
    .from("student_progress")
    .select(`
      chapter_id,
      questions_attempted,
      correct_answers,
      total_score,
      last_activity
    `)
    .order("last_activity", { ascending: false });

  if (error) throw error;

  return data;
}
export async function loadStudentAchievements() {
  const { data: achievements, error: achievementsError } =
    await supabase
      .from("achievements")
      .select("id, name, description, icon, points")
      .order("id", { ascending: true });

  if (achievementsError) throw achievementsError;

  const { data: earned, error: earnedError } =
    await supabase
      .from("student_achievements")
      .select("achievement_id, earned_at");

  if (earnedError) throw earnedError;

  return {
    achievements,
    earned
  };
}
