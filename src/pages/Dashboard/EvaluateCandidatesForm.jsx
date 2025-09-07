import React, { useEffect, useState } from "react";
import Descripton from "../../common/description";
import Upload from "../../common/Upload";
import { useNavigate, useParams } from "react-router-dom";
import useProjectStore from "../../store/useProjectStore";

function EvaluateCandidate() {
  const navigate = useNavigate();
  const { fetchProjectById, currentProject } = useProjectStore();
  const { id } = useParams();

  useEffect(() => {}, [id]);

  useEffect(() => {
    if (id) {
      fetchProjectById(id);
    }
  }, [id]);

  return (
    <div className="bg-zinc-50 m-0 p-2">
      <div className=" m-4 ">
        {/* <Descripton project={currentProject} /> */}
        <Upload project={currentProject} />
      </div>
    </div>
  );
}

export default EvaluateCandidate;
